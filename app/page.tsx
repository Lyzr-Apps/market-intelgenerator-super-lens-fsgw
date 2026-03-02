'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiFileText } from 'react-icons/fi'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

import Sidebar from './sections/Sidebar'
import type { HistoryItem } from './sections/Sidebar'
import InputForm from './sections/InputForm'
import type { FormData } from './sections/InputForm'
import LoadingState from './sections/LoadingState'
import ReportViewer from './sections/ReportViewer'
import ReportCustomizer, { DEFAULT_CUSTOMIZATION } from './sections/ReportCustomizer'
import type { ReportCustomization } from './sections/ReportCustomizer'

const AGENT_ID = '69a57f6459dc22625b36765b'
const HISTORY_KEY = 'talent-intel-history'

const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--accent': '210 40% 92%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--input': '214 32% 85%',
  '--destructive': '0 84% 60%',
  '--ring': '222 47% 11%',
  '--radius': '0.875rem',
} as React.CSSProperties

const SAMPLE_REPORT: Record<string, any> = {
  executive_summary: '## Market Intelligence Summary\n\nThe **Senior Software Engineer** market in the **San Francisco Bay Area** is experiencing strong demand with a competitive talent landscape. Key findings indicate a 15% year-over-year increase in open positions, while the talent pool has grown by only 8%, creating a supply-demand gap that favors candidates.\n\n- **Average salary range**: $180,000 - $250,000 base\n- **Time to fill**: 45-60 days average\n- **Key competitors**: FAANG companies, well-funded startups\n- **Critical skills**: Cloud-native architecture, AI/ML integration, system design',
  talent_availability: {
    market_overview: 'The San Francisco Bay Area remains one of the most competitive markets for Senior Software Engineers. Approximately **42,000 professionals** hold senior-level software engineering titles in the region, with roughly **12%** actively seeking new opportunities at any given time.',
    supply_demand_analysis: 'Current open positions: **~6,200** across the Bay Area\nActive candidates: **~5,040**\nSupply-demand ratio: **0.81** (demand exceeds supply)\n\nThis represents a **tighter market** compared to the national average ratio of 1.2.',
    geographic_insights: '- **San Francisco**: Highest concentration (35% of roles), premium salary zone\n- **South Bay / Silicon Valley**: 30% of roles, strong startup presence\n- **East Bay**: Growing hub (15%), more cost-effective\n- **Remote-eligible**: 40% of Bay Area postings now offer hybrid/remote options',
    key_metrics: '- **Monthly job postings**: 1,200+ new positions\n- **Average applications per role**: 85-120\n- **Passive candidate response rate**: 18-22%\n- **Offer acceptance rate**: 72%',
  },
  compensation_benchmarks: {
    salary_ranges: '**Base Salary Ranges (Annual)**:\n- P25: $175,000\n- P50 (Median): $210,000\n- P75: $245,000\n- P90: $280,000\n\nStartup equity can add **$50K-$200K** in annualized value depending on stage.',
    total_compensation: '**Total Compensation (Base + Equity + Bonus)**:\n- Mid-range: $280,000 - $380,000\n- Top-tier (FAANG): $400,000 - $550,000+\n- Growth-stage startups: $250,000 - $400,000 (higher equity upside)',
    benefits_overview: '**Standard Benefits Package**:\n- Health, dental, vision (100% employee, 80% dependents)\n- 401(k) with 4-6% match\n- 15-25 days PTO + company holidays\n- Learning stipend: $2,000-$5,000/year\n- Remote work flexibility',
    trends: '- Base salaries increased **6-8%** YoY in 2024\n- Equity grants are becoming more transparent (band publishing)\n- Sign-on bonuses returning: **$20K-$50K** for competitive hires\n- Cost-of-living adjustments for remote workers remain contentious',
  },
  competitor_hiring: {
    active_competitors: '**Top Hiring Companies (by volume)**:\n1. Google - 180+ open senior SWE roles\n2. Meta - 120+ positions\n3. Apple - 95+ roles\n4. Salesforce - 75+ roles\n5. Stripe, Airbnb, DoorDash - 40-60 each\n\n**Funded Startups** (Series B+): ~200 companies actively hiring senior engineers.',
    hiring_patterns: '- **Peak hiring**: January-March and September-November\n- **Fastest movers**: Startups (2-3 week processes)\n- **Slowest movers**: Large enterprises (6-8 week processes)\n- **Trend**: Increasing use of take-home projects over whiteboard interviews',
    employer_branding: '**Top EVP Themes by Competitors**:\n- Technical challenge and scale (Google, Meta)\n- Mission-driven work (Airbnb, Stripe)\n- Work-life balance (Salesforce)\n- Equity upside (early-stage startups)\n- AI/ML innovation opportunities (OpenAI, Anthropic)',
    market_positioning: 'To compete effectively, position your employer brand around:\n- **Unique technical challenges** your product presents\n- **Team autonomy and ownership** over large features\n- **Career growth velocity** vs. larger companies\n- **Transparent compensation** practices',
  },
  skills_trends: {
    technical_skills: '**Most In-Demand Skills**:\n1. Cloud platforms (AWS/GCP/Azure) - 92% of postings\n2. Distributed systems design - 78%\n3. Python / Go / Rust - 75%\n4. Kubernetes & containerization - 68%\n5. CI/CD & DevOps practices - 65%\n6. AI/ML integration - 55% (growing rapidly)',
    soft_skills: '- **Technical leadership**: Mentoring junior engineers, code review culture\n- **Cross-functional collaboration**: Working with product, design, data\n- **Communication**: Technical writing, RFC authorship, architecture documentation\n- **Problem decomposition**: Breaking complex systems into manageable components',
    certifications: '**Valued Certifications**:\n- AWS Solutions Architect (Professional)\n- Google Cloud Professional Cloud Architect\n- Kubernetes (CKA/CKAD)\n- System Design certifications (less formal, portfolio-based)',
    emerging_competencies: '- **AI-assisted development**: Copilot, Cursor, AI code review\n- **Platform engineering**: Internal developer platforms\n- **Observability engineering**: OpenTelemetry, distributed tracing\n- **Security-first development**: Shift-left security practices',
  },
  sourcing_channels: {
    recommended_channels: '**Primary Channels**:\n1. LinkedIn Recruiter - widest reach\n2. Employee referrals - highest conversion (40% of hires)\n3. GitHub/open-source communities\n4. Tech conferences (Strange Loop, KubeCon)\n5. Specialized recruiters / retained search',
    channel_effectiveness: '**Channel Performance**:\n- Referrals: 45% response rate, $5K cost per hire, High quality\n- LinkedIn: 12% response rate, $15K cost per hire, Medium-High quality\n- Job boards: 3% response rate, $8K cost per hire, Medium quality\n- Events: 25% response rate, $12K cost per hire, High quality',
    niche_communities: '- **Hacker News (Who is Hiring)**: Monthly thread, high-quality candidates\n- **Blind**: Anonymous professional network, strong in Bay Area\n- **Discord/Slack communities**: Language-specific (Gophers, Rustaceans)\n- **Stack Overflow Talent**: Developer-focused platform',
    diversity_sourcing: '- **Code2040**: Bridge for Black and Latinx talent\n- **/dev/color**: Community for Black software engineers\n- **Women Who Code**: 300K+ member network\n- **Lesbians Who Tech**: 80K+ LGBTQ+ tech community\n- **Techqueria**: Latinx in Tech community',
  },
  hiring_timeline: {
    average_time_to_fill: '**Average Time to Fill**: 45-60 days\n\n- Sourcing to first screen: 5-7 days\n- Phone screens: 3-5 days\n- Technical interviews: 7-14 days\n- Onsite/final round: 5-7 days\n- Offer to acceptance: 7-14 days\n- Notice period: 14-30 days',
    process_benchmarks: '**Best-in-Class Process**:\n- Total touchpoints: 4-5 (not more)\n- Decision turnaround: 48 hours post-final\n- Candidate communication: Every 3 days minimum\n- Interview-to-offer ratio: 3:1 or better',
    optimization_tips: '- **Reduce time-to-first-response** to under 24 hours\n- **Consolidate interviews** into 1-2 days when possible\n- **Pre-close candidates** before the final round\n- **Use structured interviews** with calibrated rubrics\n- **Provide interview prep materials** to candidates upfront',
  },
  recommendations: {
    immediate_actions: '1. **Audit current job descriptions** for inclusive language and realistic requirements\n2. **Activate employee referral program** with enhanced bonuses ($5K-$10K)\n3. **Speed up interview process** to under 2 weeks end-to-end\n4. **Benchmark compensation** against latest market data quarterly',
    short_term_strategy: '- Build a **talent pipeline** of 50+ engaged passive candidates\n- Develop **employer brand content** (engineering blog, tech talks)\n- Establish **university partnerships** for future senior pipeline\n- Create **structured interview training** for all hiring managers',
    long_term_considerations: '- Invest in **internal mobility** and upskilling programs\n- Consider **geographic expansion** (Austin, Seattle, Denver) for cost arbitrage\n- Build **AI-augmented recruiting** capabilities\n- Develop **returnship programs** for experienced engineers re-entering workforce',
  },
  report_metadata: {
    role_title: 'Senior Software Engineer',
    target_market: 'San Francisco Bay Area',
    industry: 'Technology',
    seniority_level: 'Senior',
    generated_date: 'March 2, 2026',
  },
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function EmptyState() {
  return (
    <div className="mt-6 flex flex-col items-center justify-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <FiFileText className="w-7 h-7 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground tracking-[-0.01em]">Generate Your First Report</h3>
      <p className="text-sm text-muted-foreground mt-2 max-w-sm text-center leading-relaxed">Fill in the form above to create a comprehensive talent intelligence document powered by AI research agents.</p>
    </div>
  )
}

export default function Page() {
  const [formData, setFormData] = useState<FormData>({
    roleTitle: '',
    targetMarket: '',
    industry: 'Technology',
    seniorityLevel: 'Senior',
    additionalContext: '',
  })
  const [reportData, setReportData] = useState<Record<string, any> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reportHistory, setReportHistory] = useState<HistoryItem[]>([])
  const [activeHistoryIndex, setActiveHistoryIndex] = useState<number | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState('')
  const [sampleMode, setSampleMode] = useState(false)
  const [customization, setCustomization] = useState<ReportCustomization>(DEFAULT_CUSTOMIZATION)

  useEffect(() => {
    setSessionId(Date.now().toString())
  }, [])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setReportHistory(parsed)
        }
      }
    } catch { /* ignore */ }
  }, [])

  const saveHistory = useCallback((history: HistoryItem[]) => {
    setReportHistory(history)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
    } catch { /* ignore */ }
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!formData.roleTitle.trim() || !formData.targetMarket.trim()) {
      setError('Please fill in the Role Title and Target Market fields.')
      return
    }
    setLoading(true)
    setError(null)
    setReportData(null)
    setPdfUrl(null)
    setActiveHistoryIndex(null)
    setSampleMode(false)

    try {
      const message = `Generate a comprehensive Talent Ecosystem Intelligence document for the following:\nRole Title: ${formData.roleTitle}\nTarget Market/Location: ${formData.targetMarket}\nIndustry: ${formData.industry}\nSeniority Level: ${formData.seniorityLevel}${formData.additionalContext ? `\nAdditional Context: ${formData.additionalContext}` : ''}`

      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })

      if (result.success && result.response?.result) {
        const data = result.response.result
        setReportData(data)

        const files = result.module_outputs?.artifact_files
        let fileUrl: string | null = null
        if (Array.isArray(files) && files.length > 0) {
          fileUrl = files[0]?.file_url ?? null
          setPdfUrl(fileUrl)
        }

        const historyItem: HistoryItem = {
          id: Date.now().toString(),
          roleTitle: formData.roleTitle,
          targetMarket: formData.targetMarket,
          industry: formData.industry,
          seniorityLevel: formData.seniorityLevel,
          date: new Date().toLocaleDateString(),
          data: data,
          pdfUrl: fileUrl,
        }
        const newHistory = [historyItem, ...reportHistory]
        saveHistory(newHistory)
        setActiveHistoryIndex(0)
      } else {
        setError(result.error || 'Failed to generate report. Please try again.')
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }, [formData, sessionId, reportHistory, saveHistory])

  const handleRefine = useCallback(async (refinement: string) => {
    setLoading(true)
    setError(null)

    try {
      const message = `Please refine the previous Talent Ecosystem Intelligence report with the following adjustments:\n${refinement}\n\nOriginal parameters:\nRole Title: ${formData.roleTitle}\nTarget Market/Location: ${formData.targetMarket}\nIndustry: ${formData.industry}\nSeniority Level: ${formData.seniorityLevel}`

      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionId })

      if (result.success && result.response?.result) {
        const data = result.response.result
        setReportData(data)

        const files = result.module_outputs?.artifact_files
        if (Array.isArray(files) && files.length > 0) {
          setPdfUrl(files[0]?.file_url ?? null)
        }
      } else {
        setError(result.error || 'Failed to refine report. Please try again.')
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.')
    } finally {
      setLoading(false)
    }
  }, [formData, sessionId])

  const handleSelectHistory = useCallback((index: number) => {
    const item = reportHistory[index]
    if (item) {
      setReportData(item.data)
      setPdfUrl(item.pdfUrl)
      setActiveHistoryIndex(index)
      setSampleMode(false)
      setFormData({
        roleTitle: item.roleTitle,
        targetMarket: item.targetMarket,
        industry: item.industry,
        seniorityLevel: item.seniorityLevel,
        additionalContext: '',
      })
      setError(null)
    }
  }, [reportHistory])

  const handleDeleteHistory = useCallback((index: number) => {
    const newHistory = reportHistory.filter((_, i) => i !== index)
    saveHistory(newHistory)
    if (activeHistoryIndex === index) {
      setReportData(null)
      setPdfUrl(null)
      setActiveHistoryIndex(null)
    } else if (activeHistoryIndex !== null && activeHistoryIndex > index) {
      setActiveHistoryIndex(activeHistoryIndex - 1)
    }
  }, [reportHistory, activeHistoryIndex, saveHistory])

  const handleNewReport = useCallback(() => {
    setReportData(null)
    setPdfUrl(null)
    setActiveHistoryIndex(null)
    setError(null)
    setSampleMode(false)
    setFormData({
      roleTitle: '',
      targetMarket: '',
      industry: 'Technology',
      seniorityLevel: 'Senior',
      additionalContext: '',
    })
    setSessionId(Date.now().toString())
  }, [])

  const handleSampleToggle = useCallback((checked: boolean) => {
    setSampleMode(checked)
    if (checked) {
      setReportData(SAMPLE_REPORT)
      setPdfUrl(null)
      setActiveHistoryIndex(null)
      setFormData({
        roleTitle: 'Senior Software Engineer',
        targetMarket: 'San Francisco Bay Area',
        industry: 'Technology',
        seniorityLevel: 'Senior',
        additionalContext: 'Focus on remote-first companies with strong AI/ML teams',
      })
    } else {
      setReportData(null)
      setPdfUrl(null)
      setFormData({
        roleTitle: '',
        targetMarket: '',
        industry: 'Technology',
        seniorityLevel: 'Senior',
        additionalContext: '',
      })
    }
  }, [])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex h-screen" style={{ background: 'linear-gradient(135deg, hsl(210,20%,97%) 0%, hsl(220,25%,95%) 35%, hsl(200,20%,96%) 70%, hsl(230,15%,97%) 100%)' }}>
          <Sidebar
            reportHistory={reportHistory}
            activeHistoryIndex={activeHistoryIndex}
            onSelectHistory={handleSelectHistory}
            onNewReport={handleNewReport}
            onDeleteHistory={handleDeleteHistory}
          />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-6">
              <div className="flex items-center justify-end gap-2 mb-4">
                <Label htmlFor="sample-toggle" className="text-sm text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={handleSampleToggle} />
              </div>

              <InputForm
                formData={formData}
                onFormChange={setFormData}
                onGenerate={handleGenerate}
                loading={loading}
                error={error}
                onClearError={() => setError(null)}
              />

              <ReportCustomizer
                customization={customization}
                onCustomizationChange={setCustomization}
              />

              {loading ? (
                <LoadingState />
              ) : reportData ? (
                <ReportViewer
                  reportData={reportData}
                  pdfUrl={pdfUrl}
                  onRegenerate={handleGenerate}
                  onRefine={handleRefine}
                  loading={loading}
                  customization={customization}
                />
              ) : (
                <EmptyState />
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
