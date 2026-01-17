import { Circle, Info } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { useState } from 'react'
import { formatUnits } from 'viem'
import type { Asset } from '@/api'
import { cn } from '@/components/utils'
import { useFee, usePrice } from '@/hooks'
import type { FromSelection } from './FromSelector'

const DEFAULT_TOKEN_DECIMALS = 18
const USD_DECIMAL_PLACES = 2
const MAX_ERROR_DISPLAY_DECIMALS = 6

type AmountFieldProps = {
  value: string
  onChange: (value: string) => void
  selectedAsset: Asset | null
  selectedFrom: FromSelection | null
  disabled?: boolean
  onFocus?: () => void
}

export const AmountField = ({
  value,
  onChange,
  selectedAsset,
  selectedFrom,
  disabled = false,
  onFocus,
}: AmountFieldProps) => {
  const [isFocused, setIsFocused] = useState(false)
  const [hasImageError, setHasImageError] = useState(false)

  const { data: fee, isLoading: feeLoading } = useFee(selectedAsset?.id)
  const { data: price } = usePrice(selectedAsset?.coinGeckoId)

  const balance = selectedFrom?.balance ?? '0'
  const decimals = selectedAsset?.decimals ?? DEFAULT_TOKEN_DECIMALS

  const balanceFormatted = formatUnits(BigInt(balance), decimals)
  const balanceNumber = Number(balanceFormatted)

  const feeFormatted = fee ? formatUnits(BigInt(fee), decimals) : '0'
  const feeNumber = Number(feeFormatted)

  const availableAmount = Math.max(0, balanceNumber - feeNumber)

  const balanceUsd = price ? balanceNumber * price : 0
  const availableUsd = price ? availableAmount * price : 0

  const handleMaxClick = () => {
    if (disabled || !fee) return
    const maxAmount = BigInt(balance) - BigInt(fee)
    if (maxAmount <= 0n) {
      onChange('0')
    } else {
      onChange(formatUnits(maxAmount, decimals))
    }
  }

  const handleInputChange = ({ target: { value: inputValue } }: ChangeEvent<HTMLInputElement>) => {
    if (inputValue === '') {
      onChange('')
      return
    }
    const validDecimalPattern = new RegExp(`^\\d*\\.?\\d{0,${decimals}}$`)
    if (validDecimalPattern.test(inputValue)) {
      onChange(inputValue)
    }
  }

  const amountNumber = Number(value) || 0
  const isOverBalance = amountNumber > balanceNumber
  const isOverAvailable = amountNumber > availableAmount
  const hasValidationError = value !== '' && (isOverBalance || isOverAvailable)

  const handleFocus = () => {
    setIsFocused(true)
    onFocus?.()
  }

  const handleBlur = () => {
    setIsFocused(false)
  }

  return (
    <div
      className={cn(
        'flex flex-col py-4 border-b border-gray-5',
        disabled && 'opacity-50 pointer-events-none',
      )}
    >
      <AmountInputRow
        value={value}
        selectedAsset={selectedAsset}
        disabled={disabled}
        isFocused={isFocused}
        hasValidationError={hasValidationError}
        hasImageError={hasImageError}
        feeLoading={feeLoading}
        fee={fee}
        onInputChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onMaxClick={handleMaxClick}
        onImageError={() => setHasImageError(true)}
      />

      <AvailableBalanceRow
        price={price}
        balanceUsd={balanceUsd}
        balanceNumber={balanceNumber}
        symbol={selectedAsset?.symbol}
      />

      {isFocused && availableUsd > 0 && <MaxTransactionHelper availableUsd={availableUsd} />}

      {hasValidationError && (
        <ValidationError
          isOverBalance={isOverBalance}
          amountNumber={amountNumber}
          availableAmount={availableAmount}
          decimals={decimals}
          symbol={selectedAsset?.symbol}
        />
      )}

      <FeeDisplayRow
        feeLoading={feeLoading}
        fee={fee}
        feeFormatted={feeFormatted}
        symbol={selectedAsset?.symbol}
      />
    </div>
  )
}

type AssetBadgeProps = {
  asset: Asset
  hasImageError: boolean
  onImageError: () => void
}

const AssetBadge = ({ asset, hasImageError, onImageError }: AssetBadgeProps) => (
  <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-5/30 rounded-lg">
    {hasImageError ? (
      <Circle className="w-4 h-4 text-gray-1" fill="currentColor" />
    ) : (
      <img
        src={asset.logoUri}
        alt={asset.name}
        className="w-4 h-4 rounded-full"
        onError={onImageError}
      />
    )}
    <span className="text-[14px] font-medium text-blue-1">{asset.symbol}</span>
  </div>
)

type AmountInputRowProps = {
  value: string
  selectedAsset: Asset | null
  disabled: boolean
  isFocused: boolean
  hasValidationError: boolean
  hasImageError: boolean
  feeLoading: boolean
  fee: string | undefined
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  onFocus: () => void
  onBlur: () => void
  onMaxClick: () => void
  onImageError: () => void
}

const AmountInputRow = ({
  value,
  selectedAsset,
  disabled,
  isFocused,
  hasValidationError,
  hasImageError,
  feeLoading,
  fee,
  onInputChange,
  onFocus,
  onBlur,
  onMaxClick,
  onImageError,
}: AmountInputRowProps) => (
  <div className="flex items-start">
    <div className="w-24 shrink-0 pt-2">
      <span className="text-[14px] leading-[17px] font-medium text-gray-1">Amount</span>
    </div>

    <div className="flex-1 flex items-center gap-2">
      <div
        className={cn(
          'flex-1 flex items-center gap-2 h-10 px-3',
          'border rounded-[9px] bg-white',
          isFocused
            ? 'border-blue-highlight-dark-1 ring-2 ring-blue-highlight-dark-1/20'
            : 'border-blue-5-transparency-30',
          hasValidationError && 'border-red-highlight-1',
        )}
      >
        <input
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          value={value}
          onChange={onInputChange}
          onFocus={onFocus}
          onBlur={onBlur}
          disabled={disabled}
          className={cn(
            'flex-1 bg-transparent outline-none',
            'text-[16px] font-medium text-blue-1',
            'placeholder:text-gray-1',
          )}
        />

        {selectedAsset && (
          <AssetBadge
            asset={selectedAsset}
            hasImageError={hasImageError}
            onImageError={onImageError}
          />
        )}
      </div>

      <button
        type="button"
        onClick={onMaxClick}
        disabled={disabled || feeLoading || !fee}
        className={cn(
          'h-10 px-4 rounded-[9px]',
          'bg-blue-highlight-dark-1 text-white',
          'text-[14px] font-semibold',
          'hover:bg-blue-highlight-dark-1/90',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors',
        )}
      >
        MAX
      </button>
    </div>
  </div>
)

type AvailableBalanceRowProps = {
  price: number | undefined
  balanceUsd: number
  balanceNumber: number
  symbol: string | undefined
}

const AvailableBalanceRow = ({
  price,
  balanceUsd,
  balanceNumber,
  symbol,
}: AvailableBalanceRowProps) => (
  <div className="flex items-start mt-2">
    <div className="w-24 shrink-0" />
    <div className="flex-1 flex items-center justify-between text-[12px] font-medium">
      <div className="flex items-center gap-2">
        <span className="text-gray-1">Available</span>
        <span className="text-gray-1">
          {price
            ? `$ ${balanceUsd.toLocaleString(undefined, { minimumFractionDigits: USD_DECIMAL_PLACES, maximumFractionDigits: USD_DECIMAL_PLACES })}`
            : '--'}{' '}
          ≈ {balanceNumber.toLocaleString()} {symbol ?? ''}
        </span>
      </div>
      {/* TODO: Phase 4b - Implement "Amt. in USD" toggle */}
      <button type="button" className="text-blue-highlight-dark-1 hover:underline" disabled>
        Amt. in USD
      </button>
    </div>
  </div>
)

type MaxTransactionHelperProps = {
  availableUsd: number
}

const MaxTransactionHelper = ({ availableUsd }: MaxTransactionHelperProps) => (
  <div className="flex items-start mt-1">
    <div className="w-24 shrink-0" />
    <div className="flex items-center gap-1 text-[12px] font-medium text-gold-highlight-dark-1">
      <span>
        You can send up to ${' '}
        {availableUsd.toLocaleString(undefined, {
          minimumFractionDigits: USD_DECIMAL_PLACES,
          maximumFractionDigits: USD_DECIMAL_PLACES,
        })}{' '}
        in a single transaction.
      </span>
      <Info className="w-3 h-3" />
    </div>
  </div>
)

type ValidationErrorProps = {
  isOverBalance: boolean
  amountNumber: number
  availableAmount: number
  decimals: number
  symbol: string | undefined
}

const ValidationError = ({
  isOverBalance,
  amountNumber,
  availableAmount,
  decimals,
  symbol,
}: ValidationErrorProps) => (
  <div className="flex items-start mt-1">
    <div className="w-24 shrink-0" />
    <span className="text-[12px] font-medium text-red-highlight-1">
      {isOverBalance
        ? 'Amount exceeds balance'
        : `Insufficient balance for fee. Missing ${(amountNumber - availableAmount).toFixed(
            Math.min(decimals, MAX_ERROR_DISPLAY_DECIMALS),
          )} ${symbol ?? ''}`}
    </span>
  </div>
)

type FeeDisplayRowProps = {
  feeLoading: boolean
  fee: string | undefined
  feeFormatted: string
  symbol: string | undefined
}

const FeeDisplayRow = ({ feeLoading, fee, feeFormatted, symbol }: FeeDisplayRowProps) => (
  <div className="flex items-start mt-3">
    <div className="w-24 shrink-0">
      <div className="flex items-center gap-1">
        <span className="text-[14px] leading-[17px] font-medium text-gray-1">Fee</span>
        <Info className="w-3 h-3 text-gray-1" />
      </div>
    </div>
    <div className="flex-1">
      {feeLoading ? (
        <span className="text-[16px] font-medium text-gray-1">Loading...</span>
      ) : fee ? (
        <span className="text-[16px] font-medium text-blue-highlight-dark-1">
          {Number(feeFormatted).toLocaleString()} {symbol ?? ''}
        </span>
      ) : (
        <span className="text-[16px] font-medium text-gray-1">--</span>
      )}
    </div>
  </div>
)
