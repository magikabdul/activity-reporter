import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lufthansaApi } from '@/api/lufthansa'
import { LufthansaNewTaskPage } from '@/features/lufthansa/NewTaskPage'
import { TrecomNewTaskPage } from '@/features/trecom/NewTaskPage'
import type { TrecomTaskForm } from '@/features/trecom/schema'
import { TrecomTaskFields } from '@/features/trecom/TaskFields'

class FakeRecognition {
  static last: FakeRecognition
  onresult: ((event: unknown) => void) | null = null
  onend: (() => void) | null = null
  start() {
    FakeRecognition.last = this
  }
  stop() {}
  abort() {}
}

const hear = (transcript: string) =>
  act(() => FakeRecognition.last.onresult?.({ results: [[{ transcript }]] }))

function show(page: ReactNode) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>{page}</MemoryRouter>
    </QueryClientProvider>,
  )
}

function EditFields() {
  const form = useForm<TrecomTaskForm>({ defaultValues: { description: '', createdAt: '' } })
  return (
    <TrecomTaskFields
      form={form}
      suggestions={{ customers: [], salesmen: [] }}
      descriptionMax={500}
    />
  )
}

describe('dictation on the task forms', () => {
  beforeEach(() => vi.stubGlobal('webkitSpeechRecognition', FakeRecognition))
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    sessionStorage.clear()
  })

  it('offers it for the description and notes of a new Trecom task', () => {
    show(<TrecomNewTaskPage />)
    expect(screen.getByRole('button', { name: 'Dictate description' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dictate notes' })).toBeInTheDocument()
  })

  it('does not offer it in the edit form', () => {
    show(<EditFields />)
    expect(screen.queryByRole('button', { name: /^Dictate/ })).not.toBeInTheDocument()
  })

  it('cannot be registered mid-recording, nor with a dictated text that is too long', async () => {
    const registerTask = vi.spyOn(lufthansaApi, 'registerTask')
    show(<LufthansaNewTaskPage />)
    const submit = screen.getByRole('button', { name: 'Register task' })

    await userEvent.click(screen.getByRole('button', { name: 'Dictate description' }))
    hear('a'.repeat(300))
    await userEvent.keyboard('{Control>}{Enter}{/Control}')
    expect(submit).toBeDisabled()

    // after Stop the last words are still on their way until the recognizer ends
    await userEvent.click(screen.getByRole('button', { name: 'Stop dictating description' }))
    expect(submit).toBeDisabled()
    act(() => FakeRecognition.last.onend?.())
    expect(submit).toBeEnabled()

    await userEvent.click(submit)
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('at most 255 characters'),
    )
    expect(screen.getByText('300 / 255')).toBeInTheDocument()
    expect(registerTask).not.toHaveBeenCalled()
  })
})
