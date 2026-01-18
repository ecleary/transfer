import { useForm } from '@tanstack/react-form'
import type { FocusEvent, Ref } from 'react'
import { forwardRef, useImperativeHandle, useState } from 'react'
import { parseUnits } from 'viem'
import type { Address, Asset } from '@/api'
import { submitTransfer } from '@/api'
import { transferFormDefaultValues } from '@/schemas'
import { AmountField } from './AmountField'
import { AssetSelector } from './AssetSelector'
import { ErrorBanner } from './ErrorBanner'
import type { FromSelection } from './FromSelector'
import { FromSelector } from './FromSelector'
import { MemoField } from './MemoField'
import { Stepper } from './Stepper'
import { ToSelector } from './ToSelector'

type OpenField = 'asset' | 'from' | 'to' | null

type TransferFormProps = {
  onSubmitSuccess: () => void
  isSubmitting: boolean
  onSubmittingChange: (isSubmitting: boolean) => void
}

export type TransferFormHandle = {
  submit: () => void
  reset: () => void
}

export const TransferForm = forwardRef(
  (
    { onSubmitSuccess, isSubmitting, onSubmittingChange }: TransferFormProps,
    ref: Ref<TransferFormHandle>,
  ) => {
    const [activeStep, setActiveStep] = useState<number>(-1)
    const [openField, setOpenField] = useState<OpenField>(null)
    const [submitError, setSubmitError] = useState<string | null>(null)

    const clearSubmitError = () => setSubmitError(null)

    const form = useForm({
      defaultValues: transferFormDefaultValues,
      onSubmit: async ({ value: { asset, from, to, amount, memo } }) => {
        clearSubmitError()

        if (!asset || !from || !to || !amount || !memo) {
          setSubmitError('Please fill in all required fields.')
          return
        }

        if (memo.length > 256) {
          setSubmitError('Memo exceeds maximum length of 256 characters.')
          return
        }

        try {
          onSubmittingChange(true)
          const rawAmount = parseUnits(amount, asset.decimals).toString()
          await submitTransfer({
            vaultId: from.vault.id,
            accountIndex: from.account.index,
            assetId: asset.id,
            amount: rawAmount,
            to: to.address,
            memo: memo.trim(),
          })
          onSubmitSuccess()
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : 'An unexpected error occurred.'
          setSubmitError(errorMessage)
        } finally {
          onSubmittingChange(false)
        }
      },
    })

    const {
      asset: selectedAsset,
      from: selectedFrom,
      to: selectedTo,
      amount,
      memo,
    } = form.state.values

    useImperativeHandle(ref, () => ({
      submit: () => form.handleSubmit(),
      reset: () => {
        form.reset()
        setActiveStep(-1)
        setOpenField(null)
        clearSubmitError()
      },
    }))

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
      clearSubmitError()
    }

    const handleFromChange = (from: FromSelection) => {
      form.setFieldValue('from', from)
      // Clear dependent selection when from changes
      form.setFieldValue('to', null)
      clearSubmitError()
    }

    const handleToChange = (to: Address) => {
      form.setFieldValue('to', to)
      clearSubmitError()
    }

    const handleAmountChange = (value: string) => {
      form.setFieldValue('amount', value)
      clearSubmitError()
    }

    const handleMemoChange = (value: string) => {
      form.setFieldValue('memo', value)
      clearSubmitError()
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
      <div className="flex flex-col">
        {/* TODO: Remove this suppression once child inputs naturally handle focus/blur */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: onBlur captures events bubbling from child inputs */}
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
              disabled={isSubmitting}
            />

            <FromSelector
              value={selectedFrom}
              onChange={handleFromChange}
              selectedAsset={selectedAsset}
              isOpen={openField === 'from'}
              onToggle={() => handleFieldToggle('from', 1)}
              onClose={() => setOpenField(null)}
              onFocus={() => setActiveStep(1)}
              disabled={!selectedAsset || isSubmitting}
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
              disabled={!selectedAsset || !selectedFrom || isSubmitting}
            />

            <AmountField
              tokenAmount={amount}
              onTokenAmountChange={handleAmountChange}
              selectedAsset={selectedAsset}
              selectedFrom={selectedFrom}
              disabled={!selectedFrom || isSubmitting}
              onFocus={() => setActiveStep(3)}
            />

            <MemoField
              value={memo}
              onChange={handleMemoChange}
              disabled={isSubmitting}
              onFocus={() => setActiveStep(4)}
            />
          </div>
        </div>

        {submitError && (
          <ErrorBanner message={submitError} onDismiss={clearSubmitError} className="mt-4" />
        )}
      </div>
    )
  },
)

TransferForm.displayName = 'TransferForm'
