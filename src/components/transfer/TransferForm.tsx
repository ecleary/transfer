import type { FocusEvent } from 'react'
import { useState } from 'react'
import type { Address, Asset } from '@/api'
import { Typography } from '@/components/ui'
import { AssetSelector } from './AssetSelector'
import { FormFieldRow } from './FormFieldRow'
import type { FromSelection } from './FromSelector'
import { FromSelector } from './FromSelector'
import { Stepper } from './Stepper'
import { ToSelector } from './ToSelector'

type OpenField = 'asset' | 'from' | 'to' | null

export const TransferForm = () => {
  const [activeStep, setActiveStep] = useState<number>(-1)
  const [openField, setOpenField] = useState<OpenField>(null)

  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [selectedFrom, setSelectedFrom] = useState<FromSelection | null>(null)
  const [selectedTo, setSelectedTo] = useState<Address | null>(null)

  const handleFormBlur = (event: FocusEvent<HTMLDivElement>) => {
    const isFocusLeavingForm = !event.currentTarget.contains(event.relatedTarget)
    if (isFocusLeavingForm) {
      setActiveStep(-1)
    }
  }

  const handleAssetChange = (asset: Asset) => {
    setSelectedAsset(asset)
    // Clear dependent selections when asset changes
    setSelectedFrom(null)
    setSelectedTo(null)
  }

  const handleFromChange = (from: FromSelection) => {
    setSelectedFrom(from)
    // Clear dependent selection when from changes
    setSelectedTo(null)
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
          onChange={setSelectedTo}
          selectedAsset={selectedAsset}
          selectedFrom={selectedFrom}
          isOpen={openField === 'to'}
          onToggle={() => handleFieldToggle('to', 2)}
          onClose={() => setOpenField(null)}
          onFocus={() => setActiveStep(2)}
          disabled={!selectedAsset || !selectedFrom}
        />

        <FormFieldRow label="Amount" onFocus={() => setActiveStep(3)} disabled={!selectedTo}>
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

        <FormFieldRow label="Memo" onFocus={() => setActiveStep(4)} disabled={!selectedTo}>
          <Typography variant="body" className="text-gray-1">
            Enter a memo
          </Typography>
        </FormFieldRow>
      </div>
    </div>
  )
}
