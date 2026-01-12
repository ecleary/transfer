import type { FocusEvent } from 'react'
import { useState } from 'react'
import { Typography } from '@/components/ui'
import { FormFieldRow } from './FormFieldRow'
import { Stepper } from './Stepper'

export const TransferForm = () => {
  const [activeStep, setActiveStep] = useState<number>(-1)

  const handleFormBlur = (event: FocusEvent<HTMLDivElement>) => {
    const isFocusLeavingForm = !event.currentTarget.contains(event.relatedTarget)
    if (isFocusLeavingForm) setActiveStep(-1)
  }

  return (
    // TODO: Remove this suppression once child inputs naturally handle focus/blur
    // biome-ignore lint/a11y/noStaticElementInteractions: onBlur captures events bubbling from child inputs
    <div className="flex gap-6" onBlur={handleFormBlur}>
      <div className="pt-4">
        <Stepper activeStep={activeStep} />
      </div>

      <div className="flex-1 flex flex-col">
        <FormFieldRow label="Asset" onFocus={() => setActiveStep(0)}>
          <Typography variant="body" className="text-gray-1">
            Select asset
          </Typography>
        </FormFieldRow>

        <FormFieldRow label="From" onFocus={() => setActiveStep(1)}>
          <Typography variant="body" className="text-gray-1">
            Select source
          </Typography>
        </FormFieldRow>

        <FormFieldRow label="To" onFocus={() => setActiveStep(2)}>
          <Typography variant="body" className="text-gray-1">
            Select destination
          </Typography>
        </FormFieldRow>

        <FormFieldRow label="Amount" onFocus={() => setActiveStep(3)}>
          <div className="flex flex-col gap-1">
            <Typography variant="body" className="text-gray-1">
              0.00
            </Typography>
            <div className="flex items-center gap-4 text-sm">
              <Typography variant="caption" className="text-gray-1">
                Fee
              </Typography>
              <Typography variant="caption" className="text-gray-1">
                --
              </Typography>
            </div>
          </div>
        </FormFieldRow>

        <FormFieldRow label="Memo" onFocus={() => setActiveStep(4)}>
          <Typography variant="body" className="text-gray-1">
            Enter a memo
          </Typography>
        </FormFieldRow>
      </div>
    </div>
  )
}
