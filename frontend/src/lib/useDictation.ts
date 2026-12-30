import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

// Chrome's speech recognition (the recording goes to Google). The DOM typings have its events
// but not the recognizer itself.
interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  /** words like "kropka" are not needed: the recognizer adds punctuation where it can */
  unspokenPunctuation: boolean
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

type RecognitionConstructor = new () => Recognition

interface SpeechWindow {
  SpeechRecognition?: RecognitionConstructor
  webkitSpeechRecognition?: RecognitionConstructor
}

function recognitionConstructor(): RecognitionConstructor | undefined {
  const speech = window as unknown as SpeechWindow
  return speech.SpeechRecognition ?? speech.webkitSpeechRecognition
}

export interface DictationError {
  title: string
  message: string
}

const ERRORS: Partial<Record<SpeechRecognitionErrorCode, DictationError>> = {
  'not-allowed': {
    title: 'Microphone access denied',
    message: 'Allow the microphone for this site in the browser address bar and try again.',
  },
  'service-not-allowed': {
    title: 'Speech recognition is not allowed',
    message: 'The browser refused to start it. Check its microphone and speech settings.',
  },
  'audio-capture': {
    title: 'No microphone',
    message: 'Connect a microphone or choose one in the browser settings.',
  },
  'no-speech': {
    title: 'No speech heard',
    message: 'Check the microphone and try again.',
  },
  network: {
    title: 'Network error',
    message: 'The speech service could not be reached. Try again in a moment.',
  },
}

const failure = (code: string): DictationError => ({
  title: 'Dictation failed',
  message: `Try again (${code}).`,
})

// The browser serves one recognizer at a time, so every other microphone waits.
let recording = false
const listeners = new Set<() => void>()

function setRecordingAnywhere(value: boolean) {
  recording = value
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** True while any field records, up to the last recognised words: not the moment to submit. */
export function useIsDictating() {
  return useSyncExternalStore(subscribe, () => recording)
}

function append(existing: string, dictated: string) {
  if (!dictated) return existing
  if (!existing || /\s$/.test(existing)) return existing + dictated
  return `${existing} ${dictated}`
}

interface DictationOptions {
  /** what the field holds now; dictation is appended to it */
  value: string
  onText: (text: string) => void
  /** a disabled field takes no more text */
  disabled?: boolean
}

export function useDictation({ value, onText, disabled }: DictationOptions) {
  const [active, setActive] = useState(false)
  const [error, setError] = useState<DictationError | null>(null)
  const recognitionRef = useRef<Recognition | null>(null)
  const onTextRef = useRef(onText)
  const busy = useIsDictating()

  useEffect(() => {
    onTextRef.current = onText
  })

  const release = useCallback(() => {
    recognitionRef.current = null
    setActive(false)
    setRecordingAnywhere(false)
  }, [])

  const cancel = useCallback(() => {
    const recognition = recognitionRef.current
    if (!recognition) return
    // late results must not reach a field that is being submitted or is gone
    recognition.onresult = recognition.onerror = recognition.onend = null
    recognition.abort()
    release()
  }, [release])

  useEffect(() => {
    if (disabled) cancel()
  }, [disabled, cancel])
  useEffect(() => cancel, [cancel])

  function start() {
    const Constructor = recognitionConstructor()
    if (!Constructor || recording) return
    const recognition = new Constructor()
    recognition.lang = 'pl-PL'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.unspokenPunctuation = true
    const before = value
    recognition.onresult = (event) => {
      const dictated = Array.from(event.results, (result) => result[0]?.transcript ?? '')
      onTextRef.current(append(before, dictated.join('').trim()))
    }
    recognition.onerror = (event) => {
      if (event.error !== 'aborted') setError(ERRORS[event.error] ?? failure(event.error))
    }
    recognition.onend = release
    setError(null)
    try {
      recognition.start()
    } catch (cause) {
      setError(failure(cause instanceof Error ? cause.name : 'unknown'))
      return
    }
    recognitionRef.current = recognition
    setActive(true)
    setRecordingAnywhere(true)
  }

  return {
    supported: recognitionConstructor() !== undefined,
    recording: active,
    /** another field is being dictated */
    busy: busy && !active,
    error,
    start,
    /** ends the recording; the words still being recognised arrive first */
    stop: () => recognitionRef.current?.stop(),
  }
}
