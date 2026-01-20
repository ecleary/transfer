import { Circle, DollarSign, Info } from 'lucide-react'
import type { ChangeEvent, RefObject } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { formatUnits } from 'viem'
import type { Asset } from '@/api'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui'
import { cn } from '@/components/utils'
import { useFee, usePrice } from '@/hooks'
import { formatWithSeparators, isValidDecimalInput, removeFormatting, usdToToken } from '@/utils'
import type { FromSelection } from './FromSelector'

const DEFAULT_TOKEN_DECIMALS = 18
const USD_DECIMAL_PLACES = 2
const MAX_ERROR_DISPLAY_DECIMALS = 6

type InputMode = 'token' | 'usd'

type AmountFieldProps = {
  tokenAmount: string
  onTokenAmountChange: (value: string) => void
  selectedAsset: Asset | null
  selectedFrom: FromSelection | null
  disabled?: boolean
  onFocus?: () => void
}

export const AmountField = ({
  tokenAmount,
  onTokenAmountChange,
  selectedAsset,
  selectedFrom,
  disabled = false,
  onFocus,
}: AmountFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [hasImageError, setHasImageError] = useState(false)
  const [inputMode, setInputMode] = useState<InputMode>('token')
  const [displayValue, setDisplayValue] = useState('')

  const { data: fee, isLoading: feeLoading } = useFee(selectedAsset?.id)
  const { data: price } = usePrice(selectedAsset?.coinGeckoId)

  const balance = selectedFrom?.balance ?? '0'
  const decimals = selectedAsset?.decimals ?? DEFAULT_TOKEN_DECIMALS

  const balanceFormatted = formatUnits(BigInt(balance), decimals)
  const balanceNumber = Number(balanceFormatted)

  const feeFormatted = fee ? formatUnits(BigInt(fee), decimals) : '0'
  const feeNumber = Number(feeFormatted)

  const availableAmount = Math.max(0, balanceNumber - feeNumber)

  // USD values are for display only — float precision is acceptable (rounded for display)
  const balanceUsd = price ? balanceNumber * price : 0
  const availableUsd = price ? availableAmount * price : 0

  const tokenAmountNumber = Number(tokenAmount) || 0

  // Sync display value when token value changes externally or mode switches
  useEffect(() => {
    if (isFocused) return // Don't update while user is typing

    if (inputMode === 'token') {
      setDisplayValue(tokenAmountNumber ? formatWithSeparators(tokenAmountNumber, decimals) : '')
    } else if (price) {
      const usdEquivalent = tokenAmountNumber * price
      setDisplayValue(usdEquivalent ? formatWithSeparators(usdEquivalent, USD_DECIMAL_PLACES) : '')
    }
  }, [tokenAmountNumber, inputMode, price, decimals, isFocused])

  const handleModeToggle = useCallback(() => {
    if (!price) return // Can't toggle without price data

    if (inputMode === 'token') {
      setInputMode('usd')
      const usdEquivalent = tokenAmountNumber * price
      setDisplayValue(usdEquivalent ? formatWithSeparators(usdEquivalent, USD_DECIMAL_PLACES) : '')
    } else {
      setInputMode('token')
      setDisplayValue(tokenAmountNumber ? formatWithSeparators(tokenAmountNumber, decimals) : '')
    }
  }, [inputMode, tokenAmountNumber, price, decimals])

  const handleMaxClick = useCallback(() => {
    if (disabled || !fee) return
    const maxAmount = BigInt(balance) - BigInt(fee)
    if (maxAmount <= 0n) {
      onTokenAmountChange('0')
      setDisplayValue('0')
    } else {
      const maxTokenValue = formatUnits(maxAmount, decimals)
      onTokenAmountChange(maxTokenValue)

      if (inputMode === 'usd' && price) {
        const maxUsd = Number(maxTokenValue) * price
        setDisplayValue(formatWithSeparators(maxUsd, USD_DECIMAL_PLACES))
      } else {
        setDisplayValue(formatWithSeparators(Number(maxTokenValue), decimals))
      }
    }
  }, [disabled, fee, balance, decimals, onTokenAmountChange, inputMode, price])

  const handleInputChange = useCallback(
    ({ target: { value: inputValue } }: ChangeEvent<HTMLInputElement>) => {
      const cleanValue = removeFormatting(inputValue)

      if (cleanValue === '') {
        onTokenAmountChange('')
        setDisplayValue('')
        return
      }

      const maxDecimals = inputMode === 'usd' ? USD_DECIMAL_PLACES : decimals

      if (!isValidDecimalInput(cleanValue, maxDecimals)) {
        return // Invalid input, don't update
      }

      setDisplayValue(cleanValue)

      // Update token value (source of truth)
      if (inputMode === 'usd' && price) {
        const usdNum = Number(cleanValue) || 0
        const tokenValue = usdToToken(usdNum, price, decimals)
        onTokenAmountChange(tokenValue)
      } else {
        onTokenAmountChange(cleanValue)
      }
    },
    [inputMode, decimals, price, onTokenAmountChange],
  )

  const handleFocus = useCallback(() => {
    setIsFocused(true)
    onFocus?.()
    setDisplayValue((prev) => removeFormatting(prev))
  }, [onFocus])

  const handleBlur = useCallback(() => {
    if (!document.hasFocus()) return

    setIsFocused(false)

    const cleanValue = removeFormatting(displayValue)
    const numValue = Number(cleanValue) || 0

    if (numValue === 0) {
      setDisplayValue('')
      return
    }

    const maxDecimals = inputMode === 'usd' ? USD_DECIMAL_PLACES : decimals
    setDisplayValue(formatWithSeparators(numValue, maxDecimals))
  }, [displayValue, inputMode, decimals])

  // Validation
  const isOverBalance = tokenAmountNumber > balanceNumber
  const isOverAvailable = tokenAmountNumber > availableAmount
  const hasValidationError = tokenAmount !== '' && (isOverBalance || isOverAvailable)

  // Can toggle between token and USD modes only if price data is available
  const canToggleMode = !!price

  const handleContainerClick = () => {
    if (!disabled) {
      inputRef.current?.focus()
    }
  }

  const handleContainerMouseDown = (event: React.MouseEvent) => {
    // Prevent blur when clicking non-interactive areas within the field
    if (event.target instanceof HTMLElement && !event.target.closest('input, button')) {
      event.preventDefault()
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Click focuses input, mouseDown prevents blur
    // biome-ignore lint/a11y/useKeyWithClickEvents: Keyboard users Tab to input directly
    <div
      className={cn(
        'flex flex-col h-[136px] py-[15px] px-[25px] rounded-[12px]',
        'bg-white/40 border border-blue-5-transparency-15',
        'transition-all duration-200',
        !disabled && 'hover:bg-white cursor-pointer',
        isFocused && 'shadow-[0_4px_20px_0_rgba(104,129,153,0.3),0_0_40px_0_rgba(104,129,153,0.3)]',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
      onClick={handleContainerClick}
      onMouseDown={handleContainerMouseDown}
    >
      <AmountInputRow
        inputRef={inputRef}
        displayValue={displayValue}
        selectedAsset={selectedAsset}
        disabled={disabled}
        isFocused={isFocused}
        hasValidationError={hasValidationError}
        hasImageError={hasImageError}
        feeLoading={feeLoading}
        fee={fee}
        inputMode={inputMode}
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
        inputMode={inputMode}
        canToggle={canToggleMode}
        onToggle={handleModeToggle}
        disabled={disabled}
      />

      {isFocused && availableUsd > 0 && <MaxTransactionHelper availableUsd={availableUsd} />}

      {hasValidationError && (
        <ValidationError
          isOverBalance={isOverBalance}
          amountNumber={tokenAmountNumber}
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

const UsdBadge = () => (
  <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-5/30 rounded-lg">
    <DollarSign className="w-4 h-4 text-gray-1" />
    <span className="text-[14px] font-medium text-blue-1">USD</span>
  </div>
)

type AmountInputRowProps = {
  inputRef: RefObject<HTMLInputElement | null>
  displayValue: string
  selectedAsset: Asset | null
  disabled: boolean
  isFocused: boolean
  hasValidationError: boolean
  hasImageError: boolean
  feeLoading: boolean
  fee: string | undefined
  inputMode: InputMode
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  onFocus: () => void
  onBlur: () => void
  onMaxClick: () => void
  onImageError: () => void
}

const AmountInputRow = ({
  inputRef,
  displayValue,
  selectedAsset,
  disabled,
  isFocused,
  hasValidationError,
  hasImageError,
  feeLoading,
  fee,
  inputMode,
  onInputChange,
  onFocus,
  onBlur,
  onMaxClick,
  onImageError,
}: AmountInputRowProps) => (
  <div className="flex items-start">
    <div className="w-[175px] shrink-0 pt-2">
      <span className="text-[20px] leading-[21px] font-semibold text-blue-1">Amount</span>
    </div>

    <div className="flex-1 flex items-center gap-2">
      <div
        className={cn(
          'flex-1 flex items-center gap-2 h-10 px-3',
          'border rounded-[9px] bg-white',
          isFocused ? 'border-gray-1' : 'border-blue-5-transparency-30',
          hasValidationError && 'border-red-highlight-1',
        )}
      >
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          value={displayValue}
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

        {inputMode === 'usd' ? (
          <UsdBadge />
        ) : (
          selectedAsset && (
            <AssetBadge
              asset={selectedAsset}
              hasImageError={hasImageError}
              onImageError={onImageError}
            />
          )
        )}
      </div>

      <Tooltip>
        <TooltipTrigger asChild>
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
        </TooltipTrigger>
        {(feeLoading || !fee) && (
          <TooltipContent>{feeLoading ? 'Calculating fee...' : 'Fee unavailable'}</TooltipContent>
        )}
      </Tooltip>
    </div>
  </div>
)

type AvailableBalanceRowProps = {
  price: number | undefined
  balanceUsd: number
  balanceNumber: number
  symbol: string | undefined
  inputMode: InputMode
  canToggle: boolean
  onToggle: () => void
  disabled: boolean
}

const AvailableBalanceRow = ({
  price,
  balanceUsd,
  balanceNumber,
  symbol,
  inputMode,
  canToggle,
  onToggle,
  disabled,
}: AvailableBalanceRowProps) => (
  <div className="flex items-start mt-2">
    <div className="w-[175px] shrink-0" />
    <div className="flex-1 flex items-center justify-between text-[12px] font-medium">
      <div className="flex items-center gap-2">
        <span className="text-gray-1">Available</span>
        <span className="text-gray-1">
          {price
            ? `$${balanceUsd.toLocaleString('en-US', { minimumFractionDigits: USD_DECIMAL_PLACES, maximumFractionDigits: USD_DECIMAL_PLACES })}`
            : '--'}{' '}
          ≈ {balanceNumber.toLocaleString('en-US')} {symbol ?? ''}
        </span>
      </div>
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled || !canToggle}
        className={cn(
          'text-blue-highlight-dark-1 hover:underline',
          (disabled || !canToggle) && 'opacity-50 cursor-not-allowed',
        )}
      >
        {inputMode === 'usd' ? `Amt. in ${symbol ?? 'Token'}` : 'Amt. in USD'}
      </button>
    </div>
  </div>
)

type MaxTransactionHelperProps = {
  availableUsd: number
}

const MaxTransactionHelper = ({ availableUsd }: MaxTransactionHelperProps) => (
  <div className="flex items-start mt-1">
    <div className="w-[175px] shrink-0" />
    <div className="flex items-center gap-1 text-[12px] font-medium text-gold-highlight-dark-1">
      <span>
        You can send up to $
        {availableUsd.toLocaleString('en-US', {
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
    <div className="w-[175px] shrink-0" />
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
    <div className="w-[175px] shrink-0">
      <div className="flex items-center gap-1">
        <span className="text-[16px] leading-[120%] font-semibold text-blue-1">Fee</span>
        <Info className="w-3 h-3 text-gray-1" />
      </div>
    </div>
    <div className="flex-1">
      {feeLoading ? (
        <span className="text-[16px] font-medium text-gray-1">Loading...</span>
      ) : fee ? (
        <span className="text-[16px] font-medium text-blue-highlight-dark-1">
          {Number(feeFormatted).toLocaleString('en-US')} {symbol ?? ''}
        </span>
      ) : (
        <span className="text-[16px] font-medium text-gray-1">--</span>
      )}
    </div>
  </div>
)
