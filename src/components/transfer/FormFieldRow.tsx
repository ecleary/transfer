import type { ReactNode } from 'react'
import { Typography } from '@/components/ui'

type FormFieldRowProps = {
  label: string
  children: ReactNode
  disabled?: boolean
}

export const FormFieldRow = ({ label, children, disabled = false }: FormFieldRowProps) => (
  <div
    className={`flex items-start py-4 border-b border-gray-5 last:border-b-0 ${
      disabled ? 'opacity-50' : ''
    }`}
  >
    <div className="w-24 shrink-0">
      <Typography variant="h7" className="text-gray-1">
        {label}
      </Typography>
    </div>
    <div className="flex-1">{children}</div>
  </div>
)
