import { useMemo, useState } from 'react'
import { formatUnits } from 'viem'
import type { Account, Asset, Vault } from '@/api'
import { cn } from '@/components/utils'
import { useAccounts, useBalances, useVaults } from '@/hooks'
import { AccordionSelect } from './AccordionSelect'
import { FilterTabs } from './FilterTabs'
import { SearchInput } from './SearchInput'

const ALL_VAULTS_FILTER = 'all' as const

export type FromSelection = {
  vault: Vault
  account: Account
  balance: string
}

type FromSelectorProps = {
  value: FromSelection | null
  onChange: (selection: FromSelection) => void
  selectedAsset: Asset | null
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onFocus?: () => void
  disabled?: boolean
}

export const FromSelector = ({
  value,
  onChange,
  selectedAsset,
  isOpen,
  onToggle,
  onClose,
  onFocus,
  disabled = false,
}: FromSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeVaultId, setActiveVaultId] = useState<string>(ALL_VAULTS_FILTER)

  const { data: vaults, isLoading: vaultsLoading, error: vaultsError } = useVaults()
  const { data: accounts, isLoading: accountsLoading, error: accountsError } = useAccounts()

  const vaultTabs = useMemo(() => {
    if (!vaults || !accounts) return [{ id: ALL_VAULTS_FILTER, label: 'All', count: 0 }]

    const allTab = { id: ALL_VAULTS_FILTER, label: 'All', count: accounts.length }
    const vaultTabsWithCounts = vaults.map((vault) => ({
      id: vault.id,
      label: vault.name,
      count: accounts.filter((account) => account.vaultId === vault.id).length,
    }))

    return [allTab, ...vaultTabsWithCounts]
  }, [vaults, accounts])

  const filteredAccounts = useMemo(() => {
    if (!accounts) return []

    let filtered = accounts
    if (activeVaultId !== ALL_VAULTS_FILTER) {
      filtered = filtered.filter((account) => account.vaultId === activeVaultId)
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter((account) => account.name.toLowerCase().includes(query))
    }

    return filtered
  }, [accounts, activeVaultId, searchQuery])

  const handleSelect = (account: Account, vault: Vault, balance: string) => {
    onChange({ vault, account, balance })
    onClose()
    setSearchQuery('')
  }

  const isLoading = vaultsLoading || accountsLoading
  const error = vaultsError || accountsError

  return (
    <AccordionSelect
      label="From"
      value={value ? <SelectedFromDisplay selection={value} asset={selectedAsset} /> : undefined}
      placeholder="Select source"
      isOpen={isOpen}
      onToggle={onToggle}
      onClose={onClose}
      onFocus={onFocus}
      disabled={disabled}
      isLoading={isLoading}
      error={error ? 'Error loading accounts' : null}
    >
      <FilterTabs tabs={vaultTabs} activeTab={activeVaultId} onTabChange={setActiveVaultId} />

      <div className="px-3 pb-2">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search accounts..."
        />
      </div>

      <div className="max-h-[300px] overflow-y-auto pb-2">
        {filteredAccounts.length === 0 ? (
          <div className="px-4 py-3 text-center text-gray-1 text-[14px]">No accounts found</div>
        ) : (
          filteredAccounts.map((account) => (
            <AccountOption
              key={`${account.vaultId}-${account.index}`}
              account={account}
              vaults={vaults ?? []}
              selectedAsset={selectedAsset}
              isSelected={
                value?.account.vaultId === account.vaultId && value?.account.index === account.index
              }
              onSelect={handleSelect}
            />
          ))
        )}
      </div>
    </AccordionSelect>
  )
}

type SelectedFromDisplayProps = {
  selection: FromSelection
  asset: Asset | null
}

const SelectedFromDisplay = ({ selection, asset }: SelectedFromDisplayProps) => {
  const formattedBalance = asset ? formatUnits(BigInt(selection.balance), asset.decimals) : '0'

  return (
    <div className="flex flex-col">
      <span className="text-[16px] font-medium text-blue-1">{selection.account.name}</span>
      <span className="text-[12px] font-medium text-gray-1">
        {selection.vault.name} · {Number(formattedBalance).toLocaleString()} {asset?.symbol ?? ''}
      </span>
    </div>
  )
}

type AccountOptionProps = {
  account: Account
  vaults: Vault[]
  selectedAsset: Asset | null
  isSelected: boolean
  onSelect: (account: Account, vault: Vault, balance: string) => void
}

const AccountOption = ({
  account,
  vaults,
  selectedAsset,
  isSelected,
  onSelect,
}: AccountOptionProps) => {
  const accountVault = vaults.find((vault) => vault.id === account.vaultId)
  const { data: balances, isLoading: balanceLoading } = useBalances(
    selectedAsset?.id,
    account.vaultId,
  )

  const accountBalance = useMemo(() => {
    if (!balances) return '0'
    const balance = balances.find((balance) => balance.accountIndex === account.index)
    return balance?.balance ?? '0'
  }, [balances, account.index])

  const formattedBalance = selectedAsset
    ? formatUnits(BigInt(accountBalance), selectedAsset.decimals)
    : '0'

  const handleClick = () => {
    if (accountVault) {
      onSelect(account, accountVault, accountBalance)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'w-full flex items-center justify-between px-4 py-3 mx-2',
        'rounded-[9px] text-left',
        'transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-highlight-dark-1',
        isSelected ? 'bg-blue-highlight-4' : 'hover:bg-white/40',
      )}
      style={{ width: 'calc(100% - 16px)' }}
    >
      <div className="flex flex-col">
        <span className="text-[16px] font-medium text-blue-1">{account.name}</span>
        <span className="text-[12px] font-medium text-gray-1">
          {accountVault?.name ?? 'Unknown Vault'}
        </span>
      </div>
      <div className="flex flex-col items-end">
        {balanceLoading ? (
          <span className="text-[14px] font-medium text-gray-1">Loading...</span>
        ) : (
          <>
            <span className="text-[16px] font-medium text-blue-1">
              {Number(formattedBalance).toLocaleString()} {selectedAsset?.symbol ?? ''}
            </span>
            {/* TODO: USD value will go here once we have price data */}
          </>
        )}
      </div>
    </button>
  )
}
