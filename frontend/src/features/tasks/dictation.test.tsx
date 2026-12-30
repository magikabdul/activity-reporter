import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm, useWatch } from 'react-hook-form'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DictationTextArea } from './DictationTextArea'

class FakeRecognition {
  static last: FakeRecognition
  lang = ''
  continuous = false
  interimResults = false
  unspokenPunctuation = false
  onresult: ((event: unknown) => void) | null = null
  onerror: ((event: unknown) => void) | null = null
  onend: (() => void) | null = null
  start = vi.fn()
  stop = vi.fn(() => this.onend?.())
  abort = vi.fn()

  constructor() {
    FakeRecognition.last = this
  }

  /** what Chrome reports: every phrase heard so far, the latest possibly still interim */
  hear(...phrases: string[]) {
    act(() => this.onresult?.({ results: phrases.map((transcript) => [{ transcript }]) }))
  }

  fail(error: string) {
    act(() => {
      this.onerror?.({ error })
      this.onend?.()
    })
  }
}

interface FormProps {
  initial?: string
  disabled?: boolean
  label?: string
}

/** wired as in the task forms: react-hook-form holds the value */
function Field({ initial = '', disabled, label = 'Description' }: FormProps) {
  const { register, control, setValue } = useForm({ defaultValues: { text: initial } })
  const value = useWatch({ control, name: 'text' })
  return (
    <DictationTextArea
      label={label}
      value={value}
      disabled={disabled}
      {...register('text')}
      onDictate={(text) => setValue('text', text)}
    />
  )
}

const textbox = () => screen.getByRole('textbox', { name: 'Description' })
const start = () => userEvent.click(screen.getByRole('button', { name: 'Dictate description' }))

describe('DictationTextArea', () => {
  beforeEach(() => vi.stubGlobal('webkitSpeechRecognition', FakeRecognition))
  afterEach(() => vi.unstubAllGlobals())

  it('has no microphone when the browser cannot recognise speech', () => {
    vi.unstubAllGlobals()
    render(<Field />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(textbox()).toBeInTheDocument()
  })

  it('appends Polish speech to the typed text while the user speaks', async () => {
    render(<Field initial="Analiza." />)
    await start()

    const recognition = FakeRecognition.last
    expect(recognition).toMatchObject({ lang: 'pl-PL', continuous: true, interimResults: true })
    expect(textbox()).toHaveAttribute('readonly')

    recognition.hear('wdrożenie')
    expect(textbox()).toHaveValue('Analiza. wdrożenie')
    recognition.hear('wdrożenie firewalla', ' i testy')
    expect(textbox()).toHaveValue('Analiza. wdrożenie firewalla i testy')

    await userEvent.click(screen.getByRole('button', { name: 'Stop dictating description' }))
    expect(recognition.stop).toHaveBeenCalled()
    expect(textbox()).not.toHaveAttribute('readonly')
  })

  it('keeps text longer than the limit whole', async () => {
    render(<Field />)
    await start()
    const long = 'a'.repeat(300)
    FakeRecognition.last.hear(long)
    expect(textbox()).toHaveValue(long)
  })

  it.each([
    ['not-allowed', 'Microphone access denied'],
    ['no-speech', 'No speech heard'],
    ['network', 'Network error'],
    ['bad-grammar', 'Dictation failed'],
  ])('explains the %s error and keeps the typed text', async (error, title) => {
    render(<Field initial="Wpisany tekst" />)
    await start()
    FakeRecognition.last.fail(error)

    expect(screen.getByRole('alert')).toHaveTextContent(title)
    expect(textbox()).toHaveValue('Wpisany tekst')
    expect(screen.getByRole('button', { name: 'Dictate description' })).toBeEnabled()
  })

  it('drops the recording when the field gets disabled', async () => {
    const { rerender } = render(<Field initial="Tekst" />)
    await start()
    const recognition = FakeRecognition.last

    rerender(<Field initial="Tekst" disabled />)
    expect(recognition.abort).toHaveBeenCalled()
    expect(recognition.onresult).toBeNull()
  })

  it('lets only one field record at a time', async () => {
    const { unmount } = render(
      <>
        <Field />
        <Field label="Notes" />
      </>,
    )
    await start()
    expect(screen.getByRole('button', { name: 'Dictate notes' })).toBeDisabled()

    const recognition = FakeRecognition.last
    unmount()
    expect(recognition.abort).toHaveBeenCalled()

    render(<Field />)
    expect(screen.getByRole('button', { name: 'Dictate description' })).toBeEnabled()
  })
})
