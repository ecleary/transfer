import { Circle } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Asset, Network } from '@/api'
import { cn } from '@/components/utils'
import { useAssets, useNetworks } from '@/hooks'
import { AccordionSelect } from './AccordionSelect'
import { SearchInput } from './SearchInput'

type AssetSelectorProps = {
  value: Asset | null
  onChange: (asset: Asset) => void
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  disabled?: boolean
}

export const AssetSelector = ({
  value,
  onChange,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  disabled = false,
}: AssetSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const { data: assets, isLoading, error } = useAssets()
  const { data: networks } = useNetworks()

  const networkMap = useMemo(() => {
    if (!networks) return new Map<string, Network>()
    return new Map(networks.map((network) => [network.id, network]))
  }, [networks])

  const filteredAssets = useMemo(() => {
    if (!assets) return []
    if (!searchQuery) return assets

    const query = searchQuery.toLowerCase()
    return assets.filter((asset) => {
      const networkName = networkMap.get(asset.networkId)?.name ?? ''
      return (
        asset.name.toLowerCase().includes(query) ||
        asset.symbol.toLowerCase().includes(query) ||
        networkName.toLowerCase().includes(query)
      )
    })
  }, [assets, searchQuery, networkMap])

  const handleSelect = (asset: Asset) => {
    onChange(asset)
    onClose()
    setSearchQuery('')
  }

  const getNetworkName = (networkId: string) => networkMap.get(networkId)?.name ?? 'Unknown Network'

  return (
    <AccordionSelect
      label="Asset"
      value={
        value ? (
          <SelectedAssetDisplay asset={value} networkName={getNetworkName(value.networkId)} />
        ) : undefined
      }
      placeholder="Select asset"
      isOpen={isOpen}
      onToggle={onToggle}
      onClose={onClose}
      onFocus={onFocus}
      disabled={disabled}
      isLoading={isLoading}
      error={error ? 'Error loading assets' : null}
    >
      <div className="p-3">
        <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search assets..." />
      </div>

      <div className="max-h-[300px] overflow-y-auto pb-2">
        {filteredAssets.length === 0 ? (
          <div className="px-4 py-3 text-center text-gray-1 text-[14px]">No assets found</div>
        ) : (
          filteredAssets.map((asset) => (
            <AssetOption
              key={asset.id}
              asset={asset}
              networkName={getNetworkName(asset.networkId)}
              isSelected={value?.id === asset.id}
              onClick={() => handleSelect(asset)}
            />
          ))
        )}
      </div>
    </AccordionSelect>
  )
}

type AssetIconProps = {
  logoUri: string
  name: string
  size?: 'sm' | 'md'
}

const AssetIcon = ({ logoUri, name, size = 'md' }: AssetIconProps) => {
  const [hasError, setHasError] = useState(false)
  const sizeClass = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8'

  if (hasError) return <Circle className={cn(sizeClass, 'text-gray-1')} fill="currentColor" />

  return (
    <img
      src={logoUri}
      alt={name}
      className={cn(sizeClass, 'rounded-full')}
      onError={() => setHasError(true)}
    />
  )
}

type AssetDisplayProps = {
  asset: Asset
  networkName: string
  iconSize?: 'sm' | 'md'
}

const AssetDisplay = ({ asset, networkName, iconSize = 'md' }: AssetDisplayProps) => (
  <>
    <AssetIcon logoUri={asset.logoUri} name={asset.name} size={iconSize} />
    <div className="flex flex-col flex-1">
      <span className="text-[16px] font-medium text-blue-1">
        {asset.name} ({asset.symbol})
      </span>
      <span className="text-[12px] font-medium text-gray-1">{networkName}</span>
    </div>
  </>
)

const SelectedAssetDisplay = ({ asset, networkName }: AssetDisplayProps) => (
  <div className="flex items-center gap-3">
    <AssetDisplay asset={asset} networkName={networkName} iconSize="sm" />
  </div>
)

type AssetOptionProps = AssetDisplayProps & {
  isSelected: boolean
  onClick: () => void
}

const AssetOption = ({ asset, networkName, isSelected, onClick }: AssetOptionProps) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'w-full flex items-center gap-3 px-4 py-3 mx-2',
      'rounded-[9px] text-left',
      'transition-colors',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-highlight-dark-1',
      isSelected ? 'bg-blue-highlight-4' : 'hover:bg-white/40',
    )}
    style={{ width: 'calc(100% - 16px)' }}
  >
    <AssetDisplay asset={asset} networkName={networkName} />
  </button>
)
