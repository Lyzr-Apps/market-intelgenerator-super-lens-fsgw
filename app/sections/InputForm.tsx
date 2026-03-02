'use client'

import React from 'react'
import { FiZap } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export interface FormData {
  roleTitle: string
  targetMarket: string
  industry: string
  seniorityLevel: string
  additionalContext: string
}

interface InputFormProps {
  formData: FormData
  onFormChange: (data: FormData) => void
  onGenerate: () => void
  loading: boolean
  error: string | null
  onClearError: () => void
}

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail',
  'Education', 'Energy', 'Consulting', 'Media', 'Other'
]

const SENIORITY_LEVELS = ['Junior', 'Mid-Level', 'Senior', 'Lead', 'Executive']

export default function InputForm({
  formData,
  onFormChange,
  onGenerate,
  loading,
  error,
  onClearError,
}: InputFormProps) {
  const canGenerate = formData.roleTitle.trim() !== '' && formData.targetMarket.trim() !== '' && !loading

  return (
    <Card className="border border-border bg-card/80 backdrop-blur-md shadow-md">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold tracking-[-0.01em] text-foreground">Configure Intelligence Report</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="roleTitle" className="text-sm font-medium">Role Title <span className="text-destructive">*</span></Label>
            <Input
              id="roleTitle"
              placeholder="e.g., Senior Software Engineer"
              value={formData.roleTitle}
              onChange={(e) => {
                onClearError()
                onFormChange({ ...formData, roleTitle: e.target.value })
              }}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="targetMarket" className="text-sm font-medium">Target Market / Location <span className="text-destructive">*</span></Label>
            <Input
              id="targetMarket"
              placeholder="e.g., San Francisco Bay Area"
              value={formData.targetMarket}
              onChange={(e) => {
                onClearError()
                onFormChange({ ...formData, targetMarket: e.target.value })
              }}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="industry" className="text-sm font-medium">Industry</Label>
            <Select
              value={formData.industry}
              onValueChange={(value) => onFormChange({ ...formData, industry: value })}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select industry" />
              </SelectTrigger>
              <SelectContent>
                {INDUSTRIES.map((ind) => (
                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="seniority" className="text-sm font-medium">Seniority Level</Label>
            <Select
              value={formData.seniorityLevel}
              onValueChange={(value) => onFormChange({ ...formData, seniorityLevel: value })}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select seniority" />
              </SelectTrigger>
              <SelectContent>
                {SENIORITY_LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>{level}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <Label htmlFor="context" className="text-sm font-medium">Additional Context <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Textarea
              id="context"
              placeholder="e.g., Focus on remote-first companies, specific tech stack requirements..."
              value={formData.additionalContext}
              onChange={(e) => onFormChange({ ...formData, additionalContext: e.target.value })}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center justify-between">
            <span>{error}</span>
            <Button variant="ghost" size="sm" onClick={onClearError} className="text-destructive hover:text-destructive h-7 px-2 text-xs">
              Dismiss
            </Button>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <Button onClick={onGenerate} disabled={!canGenerate} className="gap-2 h-10 px-6 font-medium">
            {loading ? (
              <>
                <FiZap className="w-4 h-4 animate-pulse" />
                Generating...
              </>
            ) : (
              <>
                <FiZap className="w-4 h-4" />
                Generate Intelligence Report
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
