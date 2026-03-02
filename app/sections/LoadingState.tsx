'use client'

import React, { useState, useEffect } from 'react'
import { FiLoader } from 'react-icons/fi'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const LOADING_MESSAGES = [
  'Analyzing talent supply and demand...',
  'Gathering compensation benchmarks...',
  'Researching competitor hiring patterns...',
  'Evaluating skills trends and sourcing channels...',
  'Compiling intelligence document...',
]

export default function LoadingState() {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length)
    }, 3500)
    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="mt-6 border border-border bg-card/80 backdrop-blur-md shadow-md">
      <CardContent className="py-12">
        <div className="flex flex-col items-center gap-5">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <FiLoader className="w-7 h-7 text-primary animate-spin" />
            </div>
          </div>

          <div className="text-center space-y-2">
            <h3 className="text-base font-semibold text-foreground tracking-[-0.01em]">Researching Talent Ecosystem</h3>
            <p className="text-sm text-muted-foreground transition-all duration-300">{LOADING_MESSAGES[messageIndex]}</p>
          </div>

          <div className="w-full max-w-md mt-4 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-3 w-3 rounded-full" />
              <Skeleton className="h-3 flex-1" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-3 w-3 rounded-full" />
              <Skeleton className="h-3 flex-1 max-w-[80%]" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-3 w-3 rounded-full" />
              <Skeleton className="h-3 flex-1 max-w-[60%]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full max-w-md mt-4">
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
            <Skeleton className="h-20 rounded-lg" />
          </div>

          <div className="w-full max-w-md mt-2 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[75%]" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
