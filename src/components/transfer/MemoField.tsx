import type { ChangeEvent } from 'react'
import { useState } from 'react'
import { cn } from '@/components/utils'

const MAX_MEMO_LENGTH = 256

type MemoFieldProps = {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  onFocus?: () => void
}

export const MemoField = ({ value, onChange, disabled = false, onFocus }: MemoFieldProps) => {
  const [isFocused, setIsFocused] = useState(false)

  const isOverLimit = value.length > MAX_MEMO_LENGTH

  const handleChange = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => onChange(value)

  const handleFocus = () => {
    setIsFocused(true)
    onFocus?.()
  }

  const handleBlur = () => setIsFocused(false)

  return (
    <div
      className={cn(
        'flex flex-col h-[80px] py-[15px] px-[25px] rounded-[12px]',
        'bg-white/40 border border-blue-5-transparency-15',
        'transition-all duration-200',
        !disabled && 'hover:bg-white',
        isFocused && 'shadow-[0_4px_20px_0_rgba(104,129,153,0.3),0_0_40px_0_rgba(104,129,153,0.3)]',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
    >
      <div className="flex items-center">
        <div className="w-24 shrink-0">
          <span className="text-[20px] leading-[21px] font-semibold text-blue-1">Memo</span>
        </div>

        <div className="flex-1">
          <div
            className={cn(
              'flex items-center h-10 px-3',
              'border rounded-[9px] bg-white',
              isFocused
                ? 'border-blue-highlight-dark-1 ring-2 ring-blue-highlight-dark-1/20'
                : 'border-blue-5-transparency-30',
              isOverLimit && 'border-red-highlight-1',
            )}
          >
            <input
              type="text"
              placeholder="Enter a memo"
              value={value}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              disabled={disabled}
              className={cn(
                'flex-1 bg-transparent outline-none',
                'text-[16px] font-medium text-blue-1',
                'placeholder:text-gray-1',
              )}
            />
          </div>

          {isOverLimit && (
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[12px] font-medium text-red-highlight-1">
                Memo exceeds maximum length
              </span>
              <span className="text-[12px] font-medium text-red-highlight-1">
                {value.length}/{MAX_MEMO_LENGTH}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
