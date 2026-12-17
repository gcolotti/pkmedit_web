import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { useDraftStore } from '../../../../core/state/draftStore/draftStore'
import type { PokemonDetail } from '../../../../core/types/index/index'
import { MainTabPidGender } from './MainTabPidGender'

const preview = vi.hoisted(() => vi.fn())
vi.mock('../../../../core/hooks/workspaceContext/workspaceContext', () => ({
  useWorkspace: () => ({ api: { pokemon: { previewRerollPid: preview } } }),
}))

const slot = 'box-0-0'
const base = {
  summary: { species: 25, gender: 0 },
  main: { pid: 10, gender: 0 },
  cosmetic: { ribbons: [] },
} as unknown as PokemonDetail
const next = { ...base, main: { ...base.main, pid: 42 } }

function mount() {
  useDraftStore.getState().setBaseDetail(slot, base)
  const update = vi.fn()
  render(
    <MainTabPidGender
      draft={base}
      selectedSlotId={slot}
      sessionId="session"
      t={(key) => key}
      update={update}
    />,
  )
  return update
}

afterEach(() => {
  useDraftStore.setState({ baseDetails: {}, pokemonDrafts: {} })
  preview.mockReset()
  vi.restoreAllMocks()
})

it('creates the first draft from the PID preview', async () => {
  preview.mockResolvedValue(next)
  mount()
  fireEvent.click(screen.getByRole('button', { name: 'reroll' }))
  await waitFor(() =>
    expect(useDraftStore.getState().pokemonDrafts[slot]).toBe(next),
  )
})

it('keeps edits made while the PID preview was pending', async () => {
  preview.mockResolvedValue(next)
  mount()
  const newer = { ...base, main: { ...base.main, pid: 123 } }
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'shuffle' }))
    useDraftStore.getState().setDraft(slot, newer)
    await Promise.resolve()
  })
  expect(useDraftStore.getState().pokemonDrafts[slot]).toBe(newer)
})

it('does not commit a gender rejected by the API', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  preview.mockRejectedValue(new Error('Conflict'))
  const update = mount()
  fireEvent.click(screen.getByRole('button', { name: 'Female' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Conflict')
  expect(update).not.toHaveBeenCalled()
  expect(useDraftStore.getState().pokemonDrafts[slot]).toBeUndefined()
})
