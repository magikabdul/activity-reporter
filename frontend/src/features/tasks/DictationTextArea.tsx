import { Mic, Square } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextAreaField } from '@/components/ui/Field'
import { useDictation } from '@/lib/useDictation'

type DictationTextAreaProps = ComponentProps<typeof TextAreaField> & {
  /** current value of the field */
  value: string
  /** receives the whole new value while the user speaks */
  onDictate: (text: string) => void
}

/** A text area with a microphone. Without speech recognition in the browser it is a plain one. */
export function DictationTextArea({
  value,
  onDictate,
  disabled,
  ...props
}: DictationTextAreaProps) {
  const dictation = useDictation({ value, onText: onDictate, disabled })
  const field = <TextAreaField {...props} disabled={disabled} />
  if (!dictation.supported) return field

  const label = props.label.toLowerCase()

  return (
    <div className="flex flex-col gap-2">
      <TextAreaField
        {...props}
        disabled={disabled}
        // the recognizer rewrites the value as it goes, which would undo typing
        readOnly={dictation.recording}
        action={
          <Button
            size="sm"
            variant={dictation.recording ? 'danger' : undefined}
            disabled={disabled || dictation.busy}
            aria-label={dictation.recording ? `Stop dictating ${label}` : `Dictate ${label}`}
            icon={
              dictation.recording ? (
                <Square className="size-3.5 animate-pulse" aria-hidden />
              ) : (
                <Mic className="size-3.5" aria-hidden />
              )
            }
            onClick={dictation.recording ? dictation.stop : dictation.start}
          >
            {dictation.recording ? 'Stop' : 'Dictate'}
          </Button>
        }
      />
      {dictation.recording && (
        <p role="status" className="text-xs text-muted">
          Recording… speak Polish, then press Stop.
        </p>
      )}
      {dictation.error && (
        <Alert tone="danger" title={dictation.error.title}>
          {dictation.error.message}
        </Alert>
      )}
    </div>
  )
}
