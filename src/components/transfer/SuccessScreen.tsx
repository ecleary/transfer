import { Button, Typography } from '@/components/ui'

type SuccessScreenProps = {
  onNewRequest: () => void
  onViewTransaction: () => void
}

export const SuccessScreen = ({ onNewRequest, onViewTransaction }: SuccessScreenProps) => (
  <div className="w-full max-w-2xl bg-white rounded-2xl border border-[var(--card-border)] shadow-[var(--card-shadow)] p-8">
    <div className="flex flex-col items-center justify-center py-12">
      {/* Decorative circles – animation is a stretch goal */}
      <div className="relative w-32 h-32 mb-8">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border-2 border-blue-highlight-3 opacity-60" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center translate-x-4">
          <div className="w-20 h-20 rounded-full border-2 border-blue-highlight-3 opacity-40" />
        </div>
      </div>

      <Typography variant="h3" className="text-blue-1 text-center mb-4">
        Transaction
        <br />
        Successfully Created!
      </Typography>

      <Typography variant="body" className="text-gray-1 text-center mb-8 max-w-sm">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque et pharetra lectus, ut
        rhoncus velit.
      </Typography>

      <div className="flex gap-4">
        <Button variant="secondary" onClick={onViewTransaction}>
          View Transaction
        </Button>
        <Button variant="primary" onClick={onNewRequest}>
          New Request
        </Button>
      </div>
    </div>
  </div>
)
