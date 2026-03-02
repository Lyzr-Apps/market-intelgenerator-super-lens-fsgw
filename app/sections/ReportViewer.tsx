'use client'

import React, { useState } from 'react'
import {
  FiFileText, FiDownload, FiCopy, FiRefreshCw,
  FiChevronDown, FiChevronUp, FiUsers, FiDollarSign,
  FiTarget, FiAward, FiSearch, FiClock, FiCheckCircle,
  FiTrendingUp, FiSend, FiCheck
} from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { copyToClipboard } from '@/lib/clipboard'

interface ReportViewerProps {
  reportData: Record<string, any>
  pdfUrl: string | null
  onRegenerate: () => void
  onRefine: (refinement: string) => void
  loading: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

interface SectionConfig {
  key: string
  title: string
  icon: React.ReactNode
  fields: { key: string; label: string }[]
}

const SECTIONS: SectionConfig[] = [
  {
    key: 'executive_summary',
    title: 'Executive Summary',
    icon: <FiFileText className="w-4 h-4" />,
    fields: [],
  },
  {
    key: 'talent_availability',
    title: 'Talent Availability & Supply',
    icon: <FiUsers className="w-4 h-4" />,
    fields: [
      { key: 'market_overview', label: 'Market Overview' },
      { key: 'supply_demand_analysis', label: 'Supply & Demand Analysis' },
      { key: 'geographic_insights', label: 'Geographic Insights' },
      { key: 'key_metrics', label: 'Key Metrics' },
    ],
  },
  {
    key: 'compensation_benchmarks',
    title: 'Compensation & Benefits Benchmarks',
    icon: <FiDollarSign className="w-4 h-4" />,
    fields: [
      { key: 'salary_ranges', label: 'Salary Ranges' },
      { key: 'total_compensation', label: 'Total Compensation' },
      { key: 'benefits_overview', label: 'Benefits Overview' },
      { key: 'trends', label: 'Compensation Trends' },
    ],
  },
  {
    key: 'competitor_hiring',
    title: 'Competitor Hiring Patterns',
    icon: <FiTarget className="w-4 h-4" />,
    fields: [
      { key: 'active_competitors', label: 'Active Competitors' },
      { key: 'hiring_patterns', label: 'Hiring Patterns' },
      { key: 'employer_branding', label: 'Employer Branding' },
      { key: 'market_positioning', label: 'Market Positioning' },
    ],
  },
  {
    key: 'skills_trends',
    title: 'Skills & Certifications Trends',
    icon: <FiAward className="w-4 h-4" />,
    fields: [
      { key: 'technical_skills', label: 'Technical Skills' },
      { key: 'soft_skills', label: 'Soft Skills' },
      { key: 'certifications', label: 'Certifications' },
      { key: 'emerging_competencies', label: 'Emerging Competencies' },
    ],
  },
  {
    key: 'sourcing_channels',
    title: 'Talent Sourcing Channels',
    icon: <FiSearch className="w-4 h-4" />,
    fields: [
      { key: 'recommended_channels', label: 'Recommended Channels' },
      { key: 'channel_effectiveness', label: 'Channel Effectiveness' },
      { key: 'niche_communities', label: 'Niche Communities' },
      { key: 'diversity_sourcing', label: 'Diversity Sourcing' },
    ],
  },
  {
    key: 'hiring_timeline',
    title: 'Hiring Timeline & Process Benchmarks',
    icon: <FiClock className="w-4 h-4" />,
    fields: [
      { key: 'average_time_to_fill', label: 'Average Time to Fill' },
      { key: 'process_benchmarks', label: 'Process Benchmarks' },
      { key: 'optimization_tips', label: 'Optimization Tips' },
    ],
  },
  {
    key: 'recommendations',
    title: 'Actionable Recommendations',
    icon: <FiCheckCircle className="w-4 h-4" />,
    fields: [
      { key: 'immediate_actions', label: 'Immediate Actions' },
      { key: 'short_term_strategy', label: 'Short-Term Strategy' },
      { key: 'long_term_considerations', label: 'Long-Term Considerations' },
    ],
  },
]

export default function ReportViewer({
  reportData,
  pdfUrl,
  onRegenerate,
  onRefine,
  loading,
}: ReportViewerProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    SECTIONS.forEach((s) => { initial[s.key] = true })
    return initial
  })
  const [refinementText, setRefinementText] = useState('')
  const [copied, setCopied] = useState(false)

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const expandAll = () => {
    const all: Record<string, boolean> = {}
    SECTIONS.forEach((s) => { all[s.key] = true })
    setExpandedSections(all)
  }

  const collapseAll = () => {
    const all: Record<string, boolean> = {}
    SECTIONS.forEach((s) => { all[s.key] = false })
    setExpandedSections(all)
  }

  const handleCopy = async () => {
    const textParts: string[] = []
    const metadata = reportData?.report_metadata
    if (metadata) {
      textParts.push(`Talent Ecosystem Intelligence Report`)
      textParts.push(`Role: ${metadata?.role_title ?? ''} | Market: ${metadata?.target_market ?? ''} | Industry: ${metadata?.industry ?? ''} | Seniority: ${metadata?.seniority_level ?? ''}`)
      textParts.push('')
    }
    if (reportData?.executive_summary) {
      textParts.push('Executive Summary')
      textParts.push(reportData.executive_summary)
      textParts.push('')
    }
    SECTIONS.slice(1).forEach((section) => {
      const sectionData = reportData?.[section.key]
      if (sectionData && typeof sectionData === 'object') {
        textParts.push(section.title)
        section.fields.forEach((field) => {
          const val = sectionData?.[field.key]
          if (val) {
            textParts.push(`${field.label}: ${val}`)
          }
        })
        textParts.push('')
      }
    })
    const success = await copyToClipboard(textParts.join('\n'))
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleRefine = () => {
    if (refinementText.trim()) {
      onRefine(refinementText.trim())
      setRefinementText('')
    }
  }

  const metadata = reportData?.report_metadata

  return (
    <div className="mt-6 space-y-4">
      <Card className="border border-border bg-card/80 backdrop-blur-md shadow-md">
        <CardContent className="py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.01em] text-foreground">{metadata?.role_title ?? 'Intelligence Report'}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {metadata?.target_market && <Badge variant="secondary" className="text-xs font-medium">{metadata.target_market}</Badge>}
                {metadata?.industry && <Badge variant="secondary" className="text-xs font-medium">{metadata.industry}</Badge>}
                {metadata?.seniority_level && <Badge variant="outline" className="text-xs font-medium">{metadata.seniority_level}</Badge>}
                {metadata?.generated_date && <span className="text-xs text-muted-foreground">{metadata.generated_date}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {pdfUrl && (
                <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={() => window.open(pdfUrl, '_blank')}>
                  <FiDownload className="w-3.5 h-3.5" />
                  Download PDF
                </Button>
              )}
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={handleCopy} disabled={copied}>
                {copied ? <FiCheck className="w-3.5 h-3.5" /> : <FiCopy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={onRegenerate} disabled={loading}>
                <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Regenerate
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <button onClick={expandAll} className="text-xs text-primary hover:underline font-medium">Expand All</button>
            <span className="text-muted-foreground text-xs">|</span>
            <button onClick={collapseAll} className="text-xs text-primary hover:underline font-medium">Collapse All</button>
          </div>
        </CardContent>
      </Card>

      {SECTIONS.map((section) => {
        const isExpanded = expandedSections[section.key] ?? false
        const sectionData = section.key === 'executive_summary'
          ? reportData?.executive_summary
          : reportData?.[section.key]

        if (section.key === 'executive_summary' && !sectionData) return null
        if (section.key !== 'executive_summary' && (!sectionData || typeof sectionData !== 'object')) return null

        return (
          <Card key={section.key} className="border border-border bg-card/80 backdrop-blur-md shadow-sm overflow-hidden">
            <button
              onClick={() => toggleSection(section.key)}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-accent/50 transition-colors duration-200"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-primary">{section.icon}</span>
                <span className="font-medium text-sm text-foreground">{section.title}</span>
              </div>
              {isExpanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>
            {isExpanded && (
              <CardContent className="pt-0 pb-5 px-5">
                <Separator className="mb-4" />
                {section.key === 'executive_summary' ? (
                  <div className="text-foreground">{renderMarkdown(String(sectionData ?? ''))}</div>
                ) : (
                  <div className="space-y-5">
                    {section.fields.map((field) => {
                      const value = sectionData?.[field.key]
                      if (!value) return null
                      return (
                        <div key={field.key}>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">{field.label}</h4>
                          <div className="text-foreground">{renderMarkdown(String(value))}</div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )
      })}

      <Card className="border border-border bg-card/80 backdrop-blur-md shadow-sm">
        <CardContent className="py-4">
          <div className="flex items-center gap-2.5">
            <div className="text-primary">
              <FiTrendingUp className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-foreground">Refine This Report</span>
          </div>
          <div className="flex gap-2 mt-3">
            <Input
              placeholder="e.g., Add more detail on remote compensation or focus on startup competitors..."
              value={refinementText}
              onChange={(e) => setRefinementText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleRefine() }}
              className="flex-1 h-9 text-sm"
              disabled={loading}
            />
            <Button onClick={handleRefine} disabled={loading || !refinementText.trim()} size="sm" className="gap-1.5 h-9 px-4">
              <FiSend className="w-3.5 h-3.5" />
              Refine
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
