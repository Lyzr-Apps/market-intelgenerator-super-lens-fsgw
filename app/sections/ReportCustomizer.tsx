'use client'

import React, { useState } from 'react'
import {
  FiSettings, FiLayout, FiDroplet, FiType,
  FiList, FiGrid, FiAlignLeft, FiChevronDown, FiChevronUp, FiCheck
} from 'react-icons/fi'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

export interface ReportColorScheme {
  id: string
  name: string
  primary: string
  primaryFg: string
  accent: string
  accentFg: string
  background: string
  text: string
  muted: string
  border: string
  headerBg: string
  sectionBg: string
}

export interface ReportFormat {
  layout: 'detailed' | 'compact' | 'executive'
  fontFamily: 'sans' | 'serif' | 'mono'
  fontSize: 'small' | 'medium' | 'large'
  showSectionNumbers: boolean
  includeTableOfContents: boolean
  headerStyle: 'banner' | 'minimal' | 'classic'
}

export interface ReportCustomization {
  colorScheme: ReportColorScheme
  format: ReportFormat
}

export const COLOR_SCHEMES: ReportColorScheme[] = [
  {
    id: 'professional-slate',
    name: 'Professional Slate',
    primary: '#1e293b',
    primaryFg: '#f8fafc',
    accent: '#3b82f6',
    accentFg: '#ffffff',
    background: '#ffffff',
    text: '#1e293b',
    muted: '#64748b',
    border: '#e2e8f0',
    headerBg: '#1e293b',
    sectionBg: '#f8fafc',
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    primary: '#1e40af',
    primaryFg: '#eff6ff',
    accent: '#2563eb',
    accentFg: '#ffffff',
    background: '#ffffff',
    text: '#1e3a5f',
    muted: '#6b7fa8',
    border: '#bfdbfe',
    headerBg: '#1e40af',
    sectionBg: '#eff6ff',
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    primary: '#14532d',
    primaryFg: '#f0fdf4',
    accent: '#16a34a',
    accentFg: '#ffffff',
    background: '#ffffff',
    text: '#14532d',
    muted: '#6b8f71',
    border: '#bbf7d0',
    headerBg: '#14532d',
    sectionBg: '#f0fdf4',
  },
  {
    id: 'executive-charcoal',
    name: 'Executive Charcoal',
    primary: '#18181b',
    primaryFg: '#fafafa',
    accent: '#a1a1aa',
    accentFg: '#18181b',
    background: '#ffffff',
    text: '#27272a',
    muted: '#71717a',
    border: '#d4d4d8',
    headerBg: '#18181b',
    sectionBg: '#fafafa',
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    primary: '#4c1d95',
    primaryFg: '#f5f3ff',
    accent: '#7c3aed',
    accentFg: '#ffffff',
    background: '#ffffff',
    text: '#3b0764',
    muted: '#7c6f9b',
    border: '#ddd6fe',
    headerBg: '#4c1d95',
    sectionBg: '#f5f3ff',
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    primary: '#7c2d12',
    primaryFg: '#fff7ed',
    accent: '#ea580c',
    accentFg: '#ffffff',
    background: '#ffffff',
    text: '#431407',
    muted: '#9a7b6a',
    border: '#fed7aa',
    headerBg: '#7c2d12',
    sectionBg: '#fff7ed',
  },
]

export const DEFAULT_FORMAT: ReportFormat = {
  layout: 'detailed',
  fontFamily: 'sans',
  fontSize: 'medium',
  showSectionNumbers: true,
  includeTableOfContents: true,
  headerStyle: 'banner',
}

export const DEFAULT_CUSTOMIZATION: ReportCustomization = {
  colorScheme: COLOR_SCHEMES[0],
  format: DEFAULT_FORMAT,
}

interface ReportCustomizerProps {
  customization: ReportCustomization
  onCustomizationChange: (customization: ReportCustomization) => void
}

export default function ReportCustomizer({
  customization,
  onCustomizationChange,
}: ReportCustomizerProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const updateFormat = (updates: Partial<ReportFormat>) => {
    onCustomizationChange({
      ...customization,
      format: { ...customization.format, ...updates },
    })
  }

  const updateColorScheme = (scheme: ReportColorScheme) => {
    onCustomizationChange({
      ...customization,
      colorScheme: scheme,
    })
  }

  return (
    <Card className="mt-4 border border-border bg-card/80 backdrop-blur-md shadow-sm overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-accent/50 transition-colors duration-200"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-primary">
            <FiSettings className="w-4 h-4" />
          </span>
          <span className="font-medium text-sm text-foreground">Report Customization</span>
          <span className="text-xs text-muted-foreground ml-2">Format, Colors & Download Settings</span>
        </div>
        {isExpanded ? (
          <FiChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <FiChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <CardContent className="pt-0 pb-5 px-5">
          <Separator className="mb-5" />

          <div className="space-y-6">
            {/* Color Scheme Selection */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FiDroplet className="w-4 h-4 text-primary" />
                <Label className="text-sm font-semibold text-foreground">Color Scheme</Label>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                {COLOR_SCHEMES.map((scheme) => (
                  <button
                    key={scheme.id}
                    onClick={() => updateColorScheme(scheme)}
                    className={`relative flex items-center gap-2.5 p-3 rounded-lg border transition-all duration-200 text-left ${
                      customization.colorScheme.id === scheme.id
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-border hover:border-primary/30 hover:bg-accent/30'
                    }`}
                  >
                    <div className="flex gap-1 flex-shrink-0">
                      <div
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: scheme.primary }}
                      />
                      <div
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: scheme.accent }}
                      />
                      <div
                        className="w-4 h-4 rounded-full border border-gray-200"
                        style={{ backgroundColor: scheme.sectionBg }}
                      />
                    </div>
                    <span className="text-xs font-medium text-foreground truncate">{scheme.name}</span>
                    {customization.colorScheme.id === scheme.id && (
                      <FiCheck className="w-3.5 h-3.5 text-primary absolute top-1.5 right-1.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Report Layout */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FiLayout className="w-4 h-4 text-primary" />
                <Label className="text-sm font-semibold text-foreground">Report Layout</Label>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {([
                  { value: 'detailed', label: 'Detailed', desc: 'Full analysis with all sub-sections', icon: <FiAlignLeft className="w-4 h-4" /> },
                  { value: 'compact', label: 'Compact', desc: 'Condensed view, key metrics only', icon: <FiList className="w-4 h-4" /> },
                  { value: 'executive', label: 'Executive', desc: 'Summary-focused for leadership', icon: <FiGrid className="w-4 h-4" /> },
                ] as const).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => updateFormat({ layout: opt.value })}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all duration-200 ${
                      customization.format.layout === opt.value
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-border hover:border-primary/30 hover:bg-accent/30'
                    }`}
                  >
                    <span className="text-primary">{opt.icon}</span>
                    <span className="text-xs font-medium text-foreground">{opt.label}</span>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Typography & Options */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FiType className="w-4 h-4 text-primary" />
                <Label className="text-sm font-semibold text-foreground">Typography & Options</Label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Font Family</Label>
                  <Select
                    value={customization.format.fontFamily}
                    onValueChange={(v) => updateFormat({ fontFamily: v as 'sans' | 'serif' | 'mono' })}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sans">Sans-serif (Clean)</SelectItem>
                      <SelectItem value="serif">Serif (Classic)</SelectItem>
                      <SelectItem value="mono">Monospace (Technical)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Font Size</Label>
                  <Select
                    value={customization.format.fontSize}
                    onValueChange={(v) => updateFormat({ fontSize: v as 'small' | 'medium' | 'large' })}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small (10pt)</SelectItem>
                      <SelectItem value="medium">Medium (12pt)</SelectItem>
                      <SelectItem value="large">Large (14pt)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Header Style</Label>
                  <Select
                    value={customization.format.headerStyle}
                    onValueChange={(v) => updateFormat({ headerStyle: v as 'banner' | 'minimal' | 'classic' })}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="banner">Banner (Full Width)</SelectItem>
                      <SelectItem value="minimal">Minimal (Clean)</SelectItem>
                      <SelectItem value="classic">Classic (Underlined)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customization.format.showSectionNumbers}
                    onChange={(e) => updateFormat({ showSectionNumbers: e.target.checked })}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-xs font-medium text-foreground">Section Numbers</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customization.format.includeTableOfContents}
                    onChange={(e) => updateFormat({ includeTableOfContents: e.target.checked })}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-xs font-medium text-foreground">Table of Contents</span>
                </label>
              </div>
            </div>

            {/* Preview Strip */}
            <div className="rounded-lg border border-border overflow-hidden">
              <div
                className="px-4 py-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: customization.colorScheme.headerBg,
                  color: customization.colorScheme.primaryFg,
                }}
              >
                Preview: {customization.colorScheme.name}
              </div>
              <div
                className="px-4 py-3 space-y-1.5"
                style={{ backgroundColor: customization.colorScheme.sectionBg }}
              >
                <div
                  className="text-sm font-semibold"
                  style={{
                    color: customization.colorScheme.text,
                    fontFamily: customization.format.fontFamily === 'serif'
                      ? 'Georgia, serif'
                      : customization.format.fontFamily === 'mono'
                        ? 'monospace'
                        : 'system-ui, sans-serif',
                  }}
                >
                  {customization.format.showSectionNumbers ? '1. ' : ''}Executive Summary
                </div>
                <div
                  className="text-xs leading-relaxed"
                  style={{ color: customization.colorScheme.muted }}
                >
                  The talent market analysis reveals key insights across compensation, hiring trends, and sourcing strategies...
                </div>
                <div
                  className="inline-block px-2 py-0.5 rounded text-[10px] font-medium mt-1"
                  style={{
                    backgroundColor: customization.colorScheme.accent,
                    color: customization.colorScheme.accentFg,
                  }}
                >
                  High Priority
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
