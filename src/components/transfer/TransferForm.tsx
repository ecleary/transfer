import { Typography } from '@/components/ui'
import { FormFieldRow } from './FormFieldRow'

export const TransferForm = () => (
  <div className="flex flex-col">
    <FormFieldRow label="Asset">
      <Typography variant="body" className="text-gray-1">
        Select asset
      </Typography>
    </FormFieldRow>

    <FormFieldRow label="From">
      <Typography variant="body" className="text-gray-1">
        Select source
      </Typography>
    </FormFieldRow>

    <FormFieldRow label="To">
      <Typography variant="body" className="text-gray-1">
        Select destination
      </Typography>
    </FormFieldRow>

    <FormFieldRow label="Amount">
      <div className="flex flex-col gap-1">
        <Typography variant="body" className="text-gray-1">
          0.00
        </Typography>
        <div className="flex items-center gap-4 text-sm">
          <Typography variant="caption" className="text-gray-1">
            Fee
          </Typography>
          <Typography variant="caption" className="text-gray-1">
            --
          </Typography>
        </div>
      </div>
    </FormFieldRow>

    <FormFieldRow label="Memo">
      <Typography variant="body" className="text-gray-1">
        Enter a memo
      </Typography>
    </FormFieldRow>
  </div>
)
