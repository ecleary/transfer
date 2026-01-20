import { CheckCircle, ExternalLink, Vault } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Address, Asset } from '@/api'
import { cn } from '@/components/utils'
import { useAddresses } from '@/hooks'
import { SCROLLBAR_ITEM_THRESHOLD } from '@/utils'
import { AccordionSelect } from './AccordionSelect'
import { FilterTabs } from './FilterTabs'
import type { FromSelection } from './FromSelector'

const AddressFilter = {
  All: 'all',
  Vaults: 'vaults',
  Internal: 'internal',
  External: 'external',
} as const

type AddressFilterType = (typeof AddressFilter)[keyof typeof AddressFilter]

const ADDRESS_FILTER_TABS: { id: AddressFilterType; label: string }[] = [
  { id: AddressFilter.All, label: 'All' },
  { id: AddressFilter.Vaults, label: 'Vaults' },
  { id: AddressFilter.Internal, label: 'Internal Whitelist' },
  { id: AddressFilter.External, label: 'External Whitelist' },
]

const ADDRESS_FILTER_PREDICATES: Record<AddressFilterType, (address: Address) => boolean> = {
  [AddressFilter.All]: () => true,
  [AddressFilter.Vaults]: (address) => address.isVault,
  [AddressFilter.Internal]: (address) => !address.isExternal && !address.isVault,
  [AddressFilter.External]: (address) => address.isExternal,
}

type ToSelectorProps = {
  value: Address | null
  onChange: (address: Address) => void
  selectedAsset: Asset | null
  selectedFrom: FromSelection | null
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  disabled?: boolean
}

export const ToSelector = ({
  value,
  onChange,
  selectedAsset,
  selectedFrom,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  disabled = false,
}: ToSelectorProps) => {
  const [activeFilter, setActiveFilter] = useState<AddressFilterType>(AddressFilter.All)

  const networkId = selectedAsset?.networkId
  const vaultId = selectedFrom?.vault.id

  const { data: addresses, isLoading, error } = useAddresses(networkId, vaultId)

  const filteredAddresses = useMemo(() => {
    if (!addresses) return []
    return addresses.filter(ADDRESS_FILTER_PREDICATES[activeFilter])
  }, [addresses, activeFilter])

  const tabsWithCounts = useMemo(() => {
    if (!addresses) return ADDRESS_FILTER_TABS

    return ADDRESS_FILTER_TABS.map((tab) => ({
      ...tab,
      count: addresses.filter(ADDRESS_FILTER_PREDICATES[tab.id]).length,
    }))
  }, [addresses])

  const handleSelect = (address: Address) => {
    onChange(address)
    onClose()
  }

  const hasScrollbar = filteredAddresses.length > SCROLLBAR_ITEM_THRESHOLD

  return (
    <AccordionSelect
      label="To"
      value={value ? <SelectedToDisplay address={value} /> : undefined}
      placeholder="Select destination"
      isOpen={isOpen}
      onToggle={onToggle}
      onClose={onClose}
      onFocus={onFocus}
      disabled={disabled}
      isLoading={isLoading && !!networkId && !!vaultId}
      error={error ? 'Error loading addresses' : null}
      loadingText="Loading addresses..."
    >
      <div className="pb-[15px]">
        <FilterTabs tabs={tabsWithCounts} activeTab={activeFilter} onTabChange={setActiveFilter} />
      </div>

      <div className="pb-[25px]">
        <div className="max-h-[550px] overflow-y-auto overflow-x-hidden accordion-scrollbar">
          <div className={cn('flex flex-col gap-[10px]', hasScrollbar && 'pr-[10px]')}>
            {filteredAddresses.length === 0 ? (
              <div className="py-3 text-center text-gray-1 text-[14px]">No addresses found</div>
            ) : (
              filteredAddresses.map((address) => (
                <AddressOption
                  key={address.address}
                  address={address}
                  isSelected={value?.address === address.address}
                  hasScrollbar={hasScrollbar}
                  onClick={() => handleSelect(address)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </AccordionSelect>
  )
}

type SelectedToDisplayProps = {
  address: Address
}

const SelectedToDisplay = ({ address }: SelectedToDisplayProps) => (
  <div className="flex flex-col">
    <span className="text-[16px] font-medium text-blue-1">{address.name}</span>
    <span className="text-[14px] font-medium leading-[120%] text-blue-5 font-mono">
      {truncateAddress(address.address)}
    </span>
  </div>
)

type AddressOptionProps = {
  address: Address
  isSelected: boolean
  hasScrollbar: boolean
  onClick: () => void
}

const AddressOption = ({ address, isSelected, hasScrollbar, onClick }: AddressOptionProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'h-[55px] flex items-center gap-[10px] p-[10px]',
      hasScrollbar ? 'w-[545px]' : 'w-[559px]',
      'rounded-[9px] text-left cursor-pointer',
      'border transition-colors',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-highlight-dark-1',
      isSelected
        ? 'bg-white/40 border-blue-highlight-dark-1 hover:bg-white'
        : 'bg-white/40 border-transparent hover:bg-white hover:border-blue-5-transparency-15',
    )}
  >
    <AddressTypeIcon address={address} />
    <div className="flex flex-col flex-1 min-w-0">
      <span className="text-[16px] font-semibold leading-[120%] text-blue-1">{address.name}</span>
      <span className="text-[14px] font-medium leading-[120%] text-blue-5 font-mono truncate">
        {truncateAddress(address.address)}
      </span>
    </div>
    <AddressTypeBadge address={address} />
  </button>
)

const AddressTypeIcon = ({ address }: { address: Address }) => {
  if (address.isVault) {
    return (
      <div className="w-[30px] h-[30px] rounded-full bg-blue-highlight-4 flex items-center justify-center">
        <Vault className="w-4 h-4 text-blue-highlight-dark-1" />
      </div>
    )
  }
  if (address.isExternal) {
    return (
      <div className="w-[30px] h-[30px] rounded-full bg-gold-highlight-4 flex items-center justify-center">
        <ExternalLink className="w-4 h-4 text-gold-highlight-dark-1" />
      </div>
    )
  }
  return (
    <div className="w-[30px] h-[30px] rounded-full bg-green-highlight-4 flex items-center justify-center">
      <CheckCircle className="w-4 h-4 text-green-highlight-dark-1" />
    </div>
  )
}

const AddressTypeBadge = ({ address }: { address: Address }) => {
  if (address.isVault) {
    return (
      <span className="text-[10px] font-medium text-blue-highlight-dark-1 bg-blue-highlight-4 px-2 py-0.5 rounded">
        Vault
      </span>
    )
  }
  if (address.isExternal) {
    return (
      <span className="text-[10px] font-medium text-gold-highlight-dark-1 bg-gold-highlight-4 px-2 py-0.5 rounded">
        External
      </span>
    )
  }
  return (
    <span className="text-[10px] font-medium text-green-highlight-dark-1 bg-green-highlight-4 px-2 py-0.5 rounded">
      Internal
    </span>
  )
}

const truncateAddress = (address: string) => {
  if (address.length <= 16) return address
  return `${address.slice(0, 8)}...${address.slice(-6)}`
}
