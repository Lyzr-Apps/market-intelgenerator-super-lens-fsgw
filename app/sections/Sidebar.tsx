'use client'

import React from 'react'
import { FiFileText, FiPlus, FiClock, FiTrash2 } from 'react-icons/fi'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export interface HistoryItem {
  id: string
  roleTitle: string
  targetMarket: string
  industry: string
  seniorityLevel: string
  date: string
  data: Record<string, any>
  pdfUrl: string | null
}

interface SidebarProps {
  reportHistory: HistoryItem[]
  activeHistoryIndex: number | null
  onSelectHistory: (index: number) => void
  onNewReport: () => void
  onDeleteHistory: (index: number) => void
}

export default function Sidebar({
  reportHistory,
  activeHistoryIndex,
  onSelectHistory,
  onNewReport,
  onDeleteHistory,
}: SidebarProps) {
  return (
    <aside className="w-[280px] min-w-[280px] h-screen flex flex-col border-r border-border bg-[hsl(210,40%,97%)]">
      <div className="p-5">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <FiFileText className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-sm tracking-[-0.01em] leading-tight text-foreground">Talent Ecosystem</h1>
            <h1 className="font-semibold text-sm tracking-[-0.01em] leading-tight text-foreground">Intelligence</h1>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">Market Intelligence for Recruitment Teams</p>
      </div>

      <div className="px-4 pb-3">
        <Button onClick={onNewReport} className="w-full justify-start gap-2 h-9 text-sm font-medium" variant="default">
          <FiPlus className="w-4 h-4" />
          New Report
        </Button>
      </div>

      <Separator />

      <div className="px-4 pt-3 pb-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Report History</p>
      </div>

      <ScrollArea className="flex-1 px-2">
        {reportHistory.length === 0 ? (
          <div className="px-3 py-6 text-center">
            <FiClock className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No reports yet</p>
            <p className="text-xs text-muted-foreground/70 mt-1">Generated reports will appear here</p>
          </div>
        ) : (
          <div className="space-y-1 pb-4">
            {reportHistory.map((item, index) => (
              <div
                key={item.id}
                className={`group relative rounded-lg px-3 py-2.5 cursor-pointer transition-all duration-200 ${activeHistoryIndex === index ? 'bg-primary/10 border border-primary/20' : 'hover:bg-accent border border-transparent'}`}
                onClick={() => onSelectHistory(index)}
              >
                <p className="text-sm font-medium text-foreground truncate pr-6 leading-snug">{item.roleTitle}</p>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.targetMarket} &middot; {item.industry}</p>
                <p className="text-xs text-muted-foreground/60 mt-0.5">{item.date}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteHistory(index)
                  }}
                  className="absolute top-2.5 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                  aria-label="Delete report"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <Separator />

      <div className="p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span>Talent Intelligence Coordinator</span>
        </div>
        <div className="mt-1.5 ml-4 space-y-1">
          <p className="text-xs text-muted-foreground/70">Talent & Compensation Research</p>
          <p className="text-xs text-muted-foreground/70">Competitive Hiring Intelligence</p>
          <p className="text-xs text-muted-foreground/70">Skills & Sourcing Research</p>
        </div>
      </div>
    </aside>
  )
}
