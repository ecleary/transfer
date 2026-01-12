import { Button, Typography } from '@/components/ui'
import { Stepper } from './Stepper'
import { TransferForm } from './TransferForm'

type TransferCardProps = {
  onSubmit: () => void
  onStartOver: () => void
}

export const TransferCard = ({ onSubmit, onStartOver }: TransferCardProps) => (
  <div className="w-full max-w-2xl bg-white rounded-2xl border border-[var(--card-border)] shadow-[var(--card-shadow)] p-8">
    <Typography variant="h4" className="text-blue-1 mb-6">
      Transfer
    </Typography>

    <div className="flex gap-6">
      <div className="pt-4">
        <Stepper activeStep={-1} />
      </div>

      <div className="flex-1">
        <TransferForm />
      </div>
    </div>

    <div className="flex justify-end gap-3 mt-6">
      <Button variant="secondary" onClick={onStartOver}>
        Start Over
      </Button>
      <Button variant="primary" onClick={onSubmit}>
        Submit Transfer
      </Button>
    </div>
  </div>
)
