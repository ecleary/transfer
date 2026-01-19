import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { useEffect, useRef } from 'react'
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
}: AccordionSelectProps) => {
  const containerRef = useRef<HTMLDivElement>(null)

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
    if (disabled) return
    onToggle()
  }

  const handleTriggerKeyDown = ({ key, preventDefault }: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (key === 'Enter' || key === ' ') {
      preventDefault()
      onToggle()
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        onFocus={onFocus}
        disabled={disabled}
        className={cn(
          'w-full h-[80px] flex items-center justify-between cursor-pointer',
          'py-[15px] px-[25px] rounded-xl',
          'bg-white/40 border border-blue-5-transparency-15',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-highlight-dark-1 focus-visible:ring-offset-2',
          'transition-colors text-left',
          disabled && 'opacity-50 cursor-not-allowed',
        )}
      >
        <div className="flex items-center flex-1">
          <div className="w-24 shrink-0">
            <span className="text-[20px] leading-[21px] font-semibold text-blue-1">{label}</span>
          </div>
          <div className="flex-1">
            {isLoading ? (
              <div className="flex items-center gap-2 text-gray-1">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-[16px] font-medium">Loading...</span>
              </div>
            ) : error ? (
              <div className="flex items-center gap-2 text-red-highlight-1">
                <AlertCircle className="w-4 h-4" />
                <span className="text-[16px] font-medium">{error}</span>
              </div>
            ) : value ? (
              value
            ) : (
              <span className="text-[16px] font-medium text-gray-1">{placeholder}</span>
            )}
          </div>
        </div>
        <ChevronDown
          className={cn(
            'w-4 h-4 text-gray-1 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            'absolute left-0 right-0 z-50 mt-1',
            'bg-white/40 backdrop-blur-[40px]',
            'rounded-xl border border-blue-5-transparency-15',
            'shadow-[0_4px_20px_rgba(104,129,153,0.3)]',
            'overflow-hidden',
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}
