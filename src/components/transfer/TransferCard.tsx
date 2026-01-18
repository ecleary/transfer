import { useRef, useState } from 'react'
import { Button, Tooltip, TooltipContent, TooltipTrigger, Typography } from '@/components/ui'
import { cn } from '@/components/utils'
import { StartOverDialog } from './StartOverDialog'
import type { TransferFormHandle } from './TransferForm'
import { TransferForm } from './TransferForm'

type TransferCardProps = {
  onSubmitSuccess: () => void
}

export const TransferCard = ({ onSubmitSuccess }: TransferCardProps) => {
  const formRef = useRef<TransferFormHandle>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showStartOverDialog, setShowStartOverDialog] = useState(false)

  const handleSubmit = () =>
    formRef.current?.submit()


  const handleStartOver = () => {
    formRef.current?.reset()
    setShowStartOverDialog(false)
  }

  return (
    <>
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-[var(--card-border)] shadow-[var(--card-shadow)] p-8">
        <Typography variant="h4" className="text-blue-1 mb-6">
          Transfer
        </Typography>

        <TransferForm
          ref={formRef}
          onSubmitSuccess={onSubmitSuccess}
          isSubmitting={isSubmitting}
          onSubmittingChange={setIsSubmitting}
        />

        <div className="flex justify-end gap-3 mt-6">
          <Button
            variant="secondary"
            onClick={() => setShowStartOverDialog(true)}
            disabled={isSubmitting}
          >
            Start Over
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={cn(
                  'h-10 px-6 rounded-[9px]',
                  'bg-gold-highlight-2 text-gold-highlight-dark',
                  'text-[14px] font-semibold',
                  'hover:bg-gold-highlight-3',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  'transition-colors',
                )}
              >
                Submit Transfer
              </button>
            </TooltipTrigger>
            {isSubmitting && <TooltipContent>Submitting transfer...</TooltipContent>}
          </Tooltip>
        </div>
      </div>

      <StartOverDialog
        open={showStartOverDialog}
        onOpenChange={setShowStartOverDialog}
        onConfirm={handleStartOver}
      />
    </>
  )
}
