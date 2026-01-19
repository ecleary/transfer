import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/components/utils'

type AccordionSelectProps = {
  label: string
  value?: ReactNode
  placeholder: string
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  children: ReactNode
  disabled?: boolean
  isLoading?: boolean
  error?: string | null
  loadingText?: string
}

export const AccordionSelect = ({
  label,
  value,
  placeholder,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  children,
  disabled = false,
  isLoading = false,
  error = null,
  loadingText = 'Loading...',
}: AccordionSelectProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  const canExpand = !isLoading && !error

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = ({ target }: MouseEvent) => {
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const handleTriggerClick = () => {
    if (disabled || !canExpand) return
    onToggle()
  }

  const handleTriggerKeyDown = ({ key, preventDefault }: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled || !canExpand) return
    if (key === 'Enter' || key === ' ') {
      preventDefault()
      onToggle()
    }
  }

  const handleFocus = () => {
    setIsFocused(true)
    onFocus?.()
  }

  const handleBlur = () => setIsFocused(false)

  const renderRightIcon = () => {
    if (isLoading) return <Loader2 className="w-4 h-4 text-gray-1 animate-spin" />
    if (error) return <AlertCircle className="w-4 h-4 text-red-highlight-1" />
    return (
      <ChevronDown
        className={cn(
          'w-4 h-4 text-blue-1 transition-transform duration-200',
          isOpen && 'rotate-180',
        )}
      />
    )
  }

  const renderContent = () => {
    if (isLoading) return <span className="text-[16px] font-medium text-blue-1">{loadingText}</span>
    if (error) return <span className="text-[16px] font-medium text-red-highlight-1">{error}</span>
    if (value) return value
    return <span className="text-[16px] font-medium text-blue-1">{placeholder}</span>
  }

  const isExpanded = isOpen && canExpand

  return (
    <div
      ref={containerRef}
      className={cn(
        'rounded-[12px] overflow-hidden',
        'bg-white/40 border border-blue-5-transparency-15',
        'transition-all duration-300',
        !disabled && !isExpanded && 'hover:bg-white',
        isFocused && 'shadow-[0_4px_20px_0_rgba(104,129,153,0.3),0_0_40px_0_rgba(104,129,153,0.3)]',
        disabled && 'opacity-50',
      )}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-haspopup="listbox"
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        className={cn(
          'w-full h-[80px] flex items-center justify-between',
          'py-[15px] px-[25px]',
          'focus:outline-none',
          'text-left',
          disabled || !canExpand ? 'cursor-not-allowed' : 'cursor-pointer',
        )}
      >
        <div className="flex items-center flex-1">
          <div className="w-24 shrink-0">
            <span className="text-[20px] leading-[21px] font-semibold text-blue-1">{label}</span>
          </div>
          <div className="flex-1">{renderContent()}</div>
        </div>
        {renderRightIcon()}
      </button>

      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          isExpanded ? 'max-h-[665px] border-t border-blue-5-transparency-15' : 'max-h-0',
        )}
      >
        <div className="max-h-[665px] overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
