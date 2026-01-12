const STEP_IDS = ['asset', 'from', 'to', 'amount', 'memo'] as const

type StepperProps = {
  activeStep?: number
}

export const Stepper = ({ activeStep = -1 }: StepperProps) => (
  <div className="flex flex-col items-center gap-2">
    {STEP_IDS.map((stepId, index) => (
      <div
        key={stepId}
        className={`w-2 h-2 rounded-full transition-all duration-200 ${
          index === activeStep ? 'bg-blue-highlight-1 h-8' : 'bg-gray-4'
        }`}
      />
    ))}
  </div>
)
