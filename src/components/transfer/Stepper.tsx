const STEP_IDS = ['asset', 'from', 'to', 'amount', 'memo'] as const

type StepperProps = {
  activeStep?: number
}

export const Stepper = ({ activeStep = -1 }: StepperProps) => (
  <div className="flex flex-col items-start gap-[9px]">
    {STEP_IDS.map((stepId, index) => (
      <div
        key={stepId}
        className={`w-[5px] rounded-full transition-all duration-200 ${
          index === activeStep
            ? 'h-[40px] bg-blue-highlight-dark-1'
            : 'h-[5px] bg-blue-5-transparency-30'
        }`}
      />
    ))}
  </div>
)
