import { useForm } from '@tanstack/react-form'
import type { FocusEvent } from 'react'
import { useState } from 'react'
import type { Address, Asset } from '@/api'
import { Typography } from '@/components/ui'
import { transferFormDefaultValues } from '@/schemas'
import { AmountField } from './AmountField'
import { AssetSelector } from './AssetSelector'
import { FormFieldRow } from './FormFieldRow'
import type { FromSelection } from './FromSelector'
import { FromSelector } from './FromSelector'
import { Stepper } from './Stepper'
import { ToSelector } from './ToSelector'

type OpenField = 'asset' | 'from' | 'to' | null

export const TransferForm = () => {
  // UI state for stepper and accordion fields
  const [activeStep, setActiveStep] = useState<number>(-1)
  const [openField, setOpenField] = useState<OpenField>(null)

  // TanStack Form for form state management
  const form = useForm({
    defaultValues: transferFormDefaultValues,
    onSubmit: async ({ value }) => {
      // TODO: Phase 5 - Wire up to parent's onSubmit and call submitTransfer API
      console.log('Form submitted:', value)
    },
  })

  // Get current form values for dependent field logic
  const { asset: selectedAsset, from: selectedFrom, to: selectedTo, amount } = form.state.values

  const handleFormBlur = (event: FocusEvent<HTMLDivElement>) => {
    const isFocusLeavingForm = !event.currentTarget.contains(event.relatedTarget)
    if (isFocusLeavingForm) {
      setActiveStep(-1)
    }
  }

  const handleAssetChange = (asset: Asset) => {
    form.setFieldValue('asset', asset)
    // Clear dependent selections when asset changes
    form.setFieldValue('from', null)
    form.setFieldValue('to', null)
    form.setFieldValue('amount', '')
  }

  const handleFromChange = (from: FromSelection) => {
    form.setFieldValue('from', from)
    // Clear dependent selection when from changes
    form.setFieldValue('to', null)
  }

  const handleToChange = (to: Address) => {
    form.setFieldValue('to', to)
  }

  const handleAmountChange = (value: string) => {
    form.setFieldValue('amount', value)
  }

  const handleFieldToggle = (field: OpenField, step: number) => {
    if (openField === field) {
      setOpenField(null)
    } else {
      setOpenField(field)
      setActiveStep(step)
    }
  }

  return (
    // TODO: Remove this suppression once child inputs naturally handle focus/blur
    // biome-ignore lint/a11y/noStaticElementInteractions: onBlur captures events bubbling from child inputs
    <div className="flex gap-6" onBlur={handleFormBlur}>
      <div className="pt-4">
        <Stepper activeStep={activeStep} />
      </div>

      <div className="flex-1 flex flex-col">
        <AssetSelector
          value={selectedAsset}
          onChange={handleAssetChange}
          isOpen={openField === 'asset'}
          onToggle={() => handleFieldToggle('asset', 0)}
          onClose={() => setOpenField(null)}
          onFocus={() => setActiveStep(0)}
        />

        <FromSelector
          value={selectedFrom}
          onChange={handleFromChange}
          selectedAsset={selectedAsset}
          isOpen={openField === 'from'}
          onToggle={() => handleFieldToggle('from', 1)}
          onClose={() => setOpenField(null)}
          onFocus={() => setActiveStep(1)}
          disabled={!selectedAsset}
        />

        <ToSelector
          value={selectedTo}
          onChange={handleToChange}
          selectedAsset={selectedAsset}
          selectedFrom={selectedFrom}
          isOpen={openField === 'to'}
          onToggle={() => handleFieldToggle('to', 2)}
          onClose={() => setOpenField(null)}
          onFocus={() => setActiveStep(2)}
          disabled={!selectedAsset || !selectedFrom}
        />

        <AmountField
          tokenAmount={amount}
          onTokenAmountChange={handleAmountChange}
          selectedAsset={selectedAsset}
          selectedFrom={selectedFrom}
          disabled={!selectedTo}
          onFocus={() => setActiveStep(3)}
        />

        <FormFieldRow label="Memo" onFocus={() => setActiveStep(4)} disabled={!selectedTo}>
          <Typography variant="body" className="text-gray-1">
            Enter a memo
          </Typography>
        </FormFieldRow>
      </div>
    </div>
  )
}
