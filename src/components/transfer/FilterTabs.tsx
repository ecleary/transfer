import { cn } from '@/components/utils'

type FilterTab<T extends string> = {
  id: T
  label: string
  count?: number
}

type FilterTabsProps<T extends string> = {
  tabs: FilterTab<T>[]
  activeTab: T
  onTabChange: (tabId: T) => void
}

export const FilterTabs = <T extends string>({
  tabs,
  activeTab,
  onTabChange,
}: FilterTabsProps<T>) => (
  <div className="flex gap-[5px] p-2">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        onClick={() => onTabChange(tab.id)}
        className={cn(
          'h-[30px] px-[10px] py-[7px] rounded-[9px]',
          'text-[14px] font-medium leading-none',
          'transition-colors',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-highlight-dark-1',
          activeTab === tab.id
            ? 'bg-blue-highlight-4 text-blue-1'
            : 'bg-transparent text-gray-1 hover:bg-blue-highlight-5',
        )}
      >
        {tab.label}
        {tab.count !== undefined && ` (${tab.count})`}
      </button>
    ))}
  </div>
)
