import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { createTranslator } from '../../../core/i18n/i18n/i18n'
import type { PokemonDetail } from '../../../core/types/index/index'
import { PokemonEditorHeader } from './PokemonEditorHeader'

const female = {
  summary: {
    slotId: 'a',
    species: 158,
    speciesName: 'Totodile',
    gender: 1,
    shiny: false,
    form: 0,
  },
  main: { gender: 1 },
  cosmetic: { alpha: false },
  effortKind: 'statExp',
} as PokemonDetail
const male = {
  ...female,
  summary: { ...female.summary, gender: 0, shiny: true },
  main: { gender: 0 },
} as PokemonDetail

function props(
  onShinyChange: (shiny: boolean) => Promise<PokemonDetail | null>,
) {
  return {
    draft: female,
    onCopyPokemon: vi.fn(),
    onPastePokemon: vi.fn(),
    onShinyChange,
    pokemonClipboard: null,
    saveGameVersion: 41,
    selectedSlotId: 'a',
    sessionId: 's',
    setDraft: vi.fn(),
    t: createTranslator('en'),
  }
}

describe('PokemonEditorHeader shiny preview', () => {
  it('disables the toggle while calculating and explains the returned gender change', async () => {
    let resolvePreview: (detail: PokemonDetail) => void = () => {}
    const onShinyChange = vi.fn(
      () =>
        new Promise<PokemonDetail>((resolve) => {
          resolvePreview = resolve
        }),
    )
    const headerProps = props(onShinyChange)
    const { rerender } = render(<PokemonEditorHeader {...headerProps} />)

    fireEvent.click(screen.getByRole('button', { name: 'Shiny' }))
    expect(screen.getByRole('button', { name: 'Shiny' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Updating shiny state')
    expect(screen.getByRole('button', { name: 'Shiny' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    resolvePreview(male)

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'changed its gender to Male',
      ),
    )
    rerender(
      <PokemonEditorHeader
        {...headerProps}
        draft={male}
        t={createTranslator('es')}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'el género cambió a Macho',
    )
    expect(screen.getByRole('img', { name: 'Macho' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Shiny' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('shows a retry message and keeps the original gender and shiny state on failure', async () => {
    render(
      <PokemonEditorHeader
        {...props(vi.fn().mockRejectedValue(new Error('Offline')))}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Shiny' }))

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Could not change the shiny state',
      ),
    )
    expect(screen.getByRole('img', { name: 'Female' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Shiny' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Shiny' })).toBeEnabled()
  })

  it('does not display the previous slot warning after switching Pokémon', async () => {
    const headerProps = props(vi.fn().mockResolvedValue(male))
    const { rerender } = render(<PokemonEditorHeader {...headerProps} />)
    fireEvent.click(screen.getByRole('button', { name: 'Shiny' }))
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'changed its gender',
      ),
    )

    rerender(<PokemonEditorHeader {...headerProps} selectedSlotId="b" />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
