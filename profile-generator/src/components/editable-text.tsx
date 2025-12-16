'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from "@/lib/utils"
import { Check, X } from 'lucide-react'

interface EditableTextProps {
  initialValue: string
  onSave?: (value: string) => void
  className?: string
  multiline?: boolean
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div'
}

export function EditableText({ 
  initialValue, 
  onSave, 
  className, 
  multiline = false,
  as: Component = 'div'
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [value, setValue] = useState(initialValue)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  const handleSave = () => {
    setIsEditing(false)
    if (value !== initialValue) {
      onSave?.(value)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setValue(initialValue)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSave()
    }
    if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (isEditing) {
    return (
      <div className="relative group">
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className={cn(
              "w-full bg-transparent border-b-2 border-primary outline-none resize-none min-h-[100px]",
              className
            )}
            onBlur={handleSave}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className={cn(
              "w-full bg-transparent border-b-2 border-primary outline-none",
              className
            )}
            onBlur={handleSave}
          />
        )}
        <div className="absolute right-0 -bottom-6 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
           <span className="text-[10px] text-slate-400 bg-slate-100 px-1 rounded">Enter保存 / Esc取消</span>
        </div>
      </div>
    )
  }

  return (
    <Component 
      onClick={() => setIsEditing(true)}
      className={cn(
        "cursor-text hover:bg-primary/5 hover:ring-2 hover:ring-primary/20 rounded px-1 -mx-1 transition-all duration-200",
        className
      )}
      title="点击编辑"
    >
      {value}
    </Component>
  )
}

