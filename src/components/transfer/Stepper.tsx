const STEP_IDS = ['asset', 'from', 'to', 'amount', 'memo'] as const

type StepperProps = {
  activeStep?: number
}

export const Stepper = ({ activeStep = -1 }: StepperProps) => (
  <div className="flex flex-col items-center gap-2">
    {STEP_IDS.map((stepId, index) => (
      <div
        key={stepId}
        className={`w-[5px] rounded-full transition-all duration-200 ${
          index === activeStep
            ? 'h-10 bg-blue-highlight-dark-1'
            : 'h-[5px] bg-blue-5-transparency-30'
        }`}
      />
    ))}
  </div>
)
