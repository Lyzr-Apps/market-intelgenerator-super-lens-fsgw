'use client'

import React, { useState, useRef } from 'react'
import {
  FiFileText, FiDownload, FiCopy, FiRefreshCw,
  FiChevronDown, FiChevronUp, FiUsers, FiDollarSign,
  FiTarget, FiAward, FiSearch, FiClock, FiCheckCircle,
  FiTrendingUp, FiSend, FiCheck, FiPrinter
} from 'react-icons/fi'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { copyToClipboard } from '@/lib/clipboard'
import type { ReportCustomization } from './ReportCustomizer'

interface ReportViewerProps {
  reportData: Record<string, any>
  pdfUrl: string | null
  onRegenerate: () => void
  onRefine: (refinement: string) => void
  loading: boolean
  customization: ReportCustomization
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

function markdownToHtml(text: string): string {
  if (!text) return ''
  return text
    .split('\n')
    .map((line) => {
      if (line.startsWith('### ')) return `<h4>${line.slice(4)}</h4>`
      if (line.startsWith('## ')) return `<h3>${line.slice(3)}</h3>`
      if (line.startsWith('# ')) return `<h2>${line.slice(2)}</h2>`
      if (line.startsWith('- ') || line.startsWith('* '))
        return `<li>${line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`
      if (/^\d+\.\s/.test(line))
        return `<li>${line.replace(/^\d+\.\s/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`
      if (!line.trim()) return '<br/>'
      return `<p>${line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`
    })
    .join('\n')
}

function generateDownloadableHtml(
  reportData: Record<string, any>,
  customization: ReportCustomization,
): string {
  const { colorScheme, format } = customization
  const metadata = reportData?.report_metadata

  const fontFamilyMap: Record<string, string> = {
    sans: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    serif: "'Georgia', 'Times New Roman', serif",
    mono: "'Consolas', 'Courier New', monospace",
  }
  const fontSizeMap: Record<string, string> = {
    small: '10pt',
    medium: '12pt',
    large: '14pt',
  }

  const fontFamily = fontFamilyMap[format.fontFamily] || fontFamilyMap.sans
  const fontSize = fontSizeMap[format.fontSize] || fontSizeMap.medium

  let headerHtml = ''
  if (format.headerStyle === 'banner') {
    headerHtml = `
      <div style="background-color: ${colorScheme.headerBg}; color: ${colorScheme.primaryFg}; padding: 32px 40px; margin: -40px -40px 32px -40px;">
        <h1 style="margin: 0; font-size: 24pt; font-weight: 700; letter-spacing: -0.02em;">Talent Ecosystem Intelligence</h1>
        <div style="margin-top: 8px; font-size: 11pt; opacity: 0.85;">
          ${metadata?.role_title ?? ''} | ${metadata?.target_market ?? ''} | ${metadata?.industry ?? ''} | ${metadata?.seniority_level ?? ''}
        </div>
        <div style="margin-top: 4px; font-size: 9pt; opacity: 0.65;">Generated: ${metadata?.generated_date ?? new Date().toLocaleDateString()}</div>
      </div>`
  } else if (format.headerStyle === 'minimal') {
    headerHtml = `
      <div style="margin-bottom: 28px;">
        <h1 style="margin: 0; font-size: 20pt; font-weight: 600; color: ${colorScheme.primary};">Talent Ecosystem Intelligence</h1>
        <p style="margin: 6px 0 0; font-size: 10pt; color: ${colorScheme.muted};">
          ${metadata?.role_title ?? ''} &mdash; ${metadata?.target_market ?? ''} &mdash; ${metadata?.industry ?? ''} &mdash; ${metadata?.seniority_level ?? ''}
        </p>
        <p style="margin: 2px 0 0; font-size: 9pt; color: ${colorScheme.muted};">Generated: ${metadata?.generated_date ?? new Date().toLocaleDateString()}</p>
      </div>`
  } else {
    headerHtml = `
      <div style="margin-bottom: 28px; border-bottom: 3px solid ${colorScheme.primary}; padding-bottom: 16px;">
        <h1 style="margin: 0; font-size: 22pt; font-weight: 700; color: ${colorScheme.primary};">Talent Ecosystem Intelligence</h1>
        <div style="margin-top: 8px; display: flex; gap: 16px; flex-wrap: wrap;">
          <span style="font-size: 10pt; color: ${colorScheme.text}; font-weight: 600;">${metadata?.role_title ?? ''}</span>
          <span style="font-size: 10pt; color: ${colorScheme.muted};">${metadata?.target_market ?? ''}</span>
          <span style="font-size: 10pt; color: ${colorScheme.muted};">${metadata?.industry ?? ''}</span>
          <span style="font-size: 10pt; color: ${colorScheme.muted};">${metadata?.seniority_level ?? ''}</span>
        </div>
        <p style="margin: 4px 0 0; font-size: 9pt; color: ${colorScheme.muted};">Generated: ${metadata?.generated_date ?? new Date().toLocaleDateString()}</p>
      </div>`
  }

  let tocHtml = ''
  if (format.includeTableOfContents) {
    tocHtml = `
      <div style="margin-bottom: 28px; padding: 20px; background-color: ${colorScheme.sectionBg}; border: 1px solid ${colorScheme.border}; border-radius: 8px;">
        <h3 style="margin: 0 0 12px; font-size: 11pt; font-weight: 600; color: ${colorScheme.primary}; text-transform: uppercase; letter-spacing: 0.05em;">Table of Contents</h3>
        <div style="columns: 2; column-gap: 24px;">
          ${SECTIONS.map((s, idx) => `<p style="margin: 4px 0; font-size: 9.5pt;"><a href="#section-${s.key}" style="color: ${colorScheme.accent}; text-decoration: none;">${format.showSectionNumbers ? `${idx + 1}. ` : ''}${s.title}</a></p>`).join('\n')}
        </div>
      </div>`
  }

  const sectionsHtml = SECTIONS.map((section, sectionIdx) => {
    const sectionData = section.key === 'executive_summary'
      ? reportData?.executive_summary
      : reportData?.[section.key]

    if (section.key === 'executive_summary' && !sectionData) return ''
    if (section.key !== 'executive_summary' && (!sectionData || typeof sectionData !== 'object')) return ''

    const sectionNumber = format.showSectionNumbers ? `${sectionIdx + 1}. ` : ''

    if (section.key === 'executive_summary') {
      if (format.layout === 'executive') {
        return `
          <div id="section-${section.key}" style="margin-bottom: 28px; padding: 24px; background-color: ${colorScheme.sectionBg}; border-left: 4px solid ${colorScheme.accent}; border-radius: 0 8px 8px 0;">
            <h2 style="margin: 0 0 12px; font-size: 14pt; font-weight: 700; color: ${colorScheme.primary};">${sectionNumber}${section.title}</h2>
            <div style="color: ${colorScheme.text}; line-height: 1.65;">${markdownToHtml(String(sectionData ?? ''))}</div>
          </div>`
      }
      return `
        <div id="section-${section.key}" style="margin-bottom: 24px; page-break-inside: avoid;">
          <h2 style="margin: 0 0 12px; font-size: 14pt; font-weight: 700; color: ${colorScheme.primary}; border-bottom: 2px solid ${colorScheme.border}; padding-bottom: 6px;">${sectionNumber}${section.title}</h2>
          <div style="color: ${colorScheme.text}; line-height: 1.65;">${markdownToHtml(String(sectionData ?? ''))}</div>
        </div>`
    }

    const fieldsHtml = section.fields.map((field) => {
      const value = sectionData?.[field.key]
      if (!value) return ''

      if (format.layout === 'compact') {
        return `
          <div style="margin-bottom: 8px;">
            <span style="font-weight: 600; font-size: 9pt; color: ${colorScheme.primary};">${field.label}: </span>
            <span style="color: ${colorScheme.text}; font-size: 9.5pt;">${String(value).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, ' ').substring(0, 300)}${String(value).length > 300 ? '...' : ''}</span>
          </div>`
      }

      return `
        <div style="margin-bottom: 16px;">
          <h4 style="margin: 0 0 6px; font-size: 9pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: ${colorScheme.muted};">${field.label}</h4>
          <div style="color: ${colorScheme.text}; line-height: 1.6;">${markdownToHtml(String(value))}</div>
        </div>`
    }).join('\n')

    if (format.layout === 'executive' && section.key !== 'recommendations') {
      return `
        <div id="section-${section.key}" style="margin-bottom: 20px; page-break-inside: avoid;">
          <h2 style="margin: 0 0 8px; font-size: 12pt; font-weight: 700; color: ${colorScheme.primary};">${sectionNumber}${section.title}</h2>
          <div style="padding-left: 12px; border-left: 2px solid ${colorScheme.border};">${fieldsHtml}</div>
        </div>`
    }

    return `
      <div id="section-${section.key}" style="margin-bottom: 28px; page-break-inside: avoid;">
        <div style="background-color: ${colorScheme.sectionBg}; border: 1px solid ${colorScheme.border}; border-radius: 8px; overflow: hidden;">
          <div style="padding: 12px 20px; border-bottom: 1px solid ${colorScheme.border};">
            <h2 style="margin: 0; font-size: 13pt; font-weight: 700; color: ${colorScheme.primary};">${sectionNumber}${section.title}</h2>
          </div>
          <div style="padding: 20px;">${fieldsHtml}</div>
        </div>
      </div>`
  }).join('\n')

  const footerHtml = `
    <div style="margin-top: 40px; padding-top: 16px; border-top: 1px solid ${colorScheme.border}; text-align: center;">
      <p style="font-size: 8pt; color: ${colorScheme.muted};">
        Talent Ecosystem Intelligence Report &mdash; ${metadata?.role_title ?? ''} &mdash; ${metadata?.target_market ?? ''}
      </p>
      <p style="font-size: 8pt; color: ${colorScheme.muted};">
        Generated on ${metadata?.generated_date ?? new Date().toLocaleDateString()} | Confidential
      </p>
    </div>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Talent Intelligence Report - ${metadata?.role_title ?? 'Report'}</title>
  <style>
    @media print {
      body { margin: 0; padding: 0; }
      @page { margin: 20mm; size: A4; }
      .no-print { display: none !important; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      font-size: ${fontSize};
      color: ${colorScheme.text};
      background: ${colorScheme.background};
      margin: 0;
      padding: 40px;
      line-height: 1.55;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    h1, h2, h3, h4 { margin: 0; }
    p { margin: 4px 0; }
    li { margin: 3px 0; padding-left: 4px; }
    ul, ol { padding-left: 20px; margin: 6px 0; }
    strong { font-weight: 600; }
    a { color: ${colorScheme.accent}; }
    .print-btn {
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 10px 20px;
      background: ${colorScheme.primary};
      color: ${colorScheme.primaryFg};
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
      font-family: ${fontFamily};
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      z-index: 1000;
    }
    .print-btn:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <button class="print-btn no-print" onclick="window.print()">Print / Save as PDF</button>
  ${headerHtml}
  ${tocHtml}
  ${sectionsHtml}
  ${footerHtml}
</body>
</html>`
}

export default function ReportViewer({
  reportData,
  pdfUrl,
  onRegenerate,
  onRefine,
  loading,
  customization,
}: ReportViewerProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    SECTIONS.forEach((s) => { initial[s.key] = true })
    return initial
  })
  const [refinementText, setRefinementText] = useState('')
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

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

  const handleDownloadHtml = () => {
    setDownloading(true)
    try {
      const html = generateDownloadableHtml(reportData, customization)
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const meta = reportData?.report_metadata
      const filename = `talent-report-${(meta?.role_title ?? 'report').toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.html`
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setDownloading(false)
    }
  }

  const handlePrintPreview = () => {
    const html = generateDownloadableHtml(reportData, customization)
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(html)
      printWindow.document.close()
    }
  }

  const handleRefine = () => {
    if (refinementText.trim()) {
      onRefine(refinementText.trim())
      setRefinementText('')
    }
  }

  const metadata = reportData?.report_metadata
  const { colorScheme } = customization

  return (
    <div className="mt-6 space-y-4">
      {/* Report Header Card */}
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
            <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
              {pdfUrl && (
                <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={() => window.open(pdfUrl, '_blank')}>
                  <FiDownload className="w-3.5 h-3.5" />
                  Agent PDF
                </Button>
              )}
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={handleDownloadHtml} disabled={downloading}>
                <FiDownload className="w-3.5 h-3.5" />
                Download Report
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={handlePrintPreview}>
                <FiPrinter className="w-3.5 h-3.5" />
                Print / PDF
              </Button>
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

          {/* Active Color Scheme Indicator */}
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-2">
              <button onClick={expandAll} className="text-xs text-primary hover:underline font-medium">Expand All</button>
              <span className="text-muted-foreground text-xs">|</span>
              <button onClick={collapseAll} className="text-xs text-primary hover:underline font-medium">Collapse All</button>
            </div>
            <div className="flex items-center gap-1.5 ml-auto">
              <div className="flex gap-0.5">
                <div className="w-3 h-3 rounded-full border border-border" style={{ backgroundColor: colorScheme.primary }} />
                <div className="w-3 h-3 rounded-full border border-border" style={{ backgroundColor: colorScheme.accent }} />
              </div>
              <span className="text-[10px] text-muted-foreground">{colorScheme.name} theme applied to downloads</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Sections */}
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

      {/* Refinement Input */}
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
