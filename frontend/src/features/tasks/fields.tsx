import type { UseFormRegisterReturn } from 'react-hook-form'
import { DateField, TextAreaField } from '@/components/ui/Field'
import { todayIso } from '@/lib/date'
import { DictationTextArea } from './DictationTextArea'

// Fields every task form shares (create and edit, both companies) — labels, hints and
// constraints live here once.

interface FieldProps {
  registration: UseFormRegisterReturn
  error?: string
  disabled?: boolean
}

interface TaskDateFieldProps extends FieldProps {
  /** current value, shown formatted */
  value: string
}

export function TaskDateField({ registration, error, disabled, value }: TaskDateFieldProps) {
  return (
    <DateField
      label="Date"
      value={value}
      max={todayIso()}
      error={error}
      disabled={disabled}
      {...registration}
    />
  )
}

interface DescriptionFieldProps extends FieldProps {
  /** current value, for the counter */
  value: string
  max: number
  placeholder?: string
  autoFocus?: boolean
  /** adds a microphone; receives the new value while the user speaks */
  onDictate?: (text: string) => void
}

export function DescriptionField({
  registration,
  error,
  disabled,
  value,
  max,
  placeholder,
  autoFocus,
  onDictate,
}: DescriptionFieldProps) {
  const props = {
    label: 'Description',
    placeholder,
    hint: `${value.trim().length} / ${max}`,
    error,
    disabled,
    autoFocus,
    // <Dialog> moves the initial focus here (showModal() ignores autoFocus)
    ...(autoFocus ? { 'data-autofocus': true } : {}),
    ...registration,
  }
  return onDictate ? (
    <DictationTextArea {...props} value={value} onDictate={onDictate} />
  ) : (
    <TextAreaField {...props} />
  )
}
