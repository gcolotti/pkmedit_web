import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useDraftStore } from '../../state/draftStore/draftStore'
import type { LegalityReport, PokemonDetail } from '../../types/index/index'
import { usePokemonSelection } from './usePokemonSelection'

const oldReport: LegalityReport = {
  slotId: 'a',
  legal: false,
  severity: 'error',
  report: '',
  checks: [
    {
      identifier: 'PID',
      severity: 'error',
      code: 'old',
      valid: false,
      message: 'old issue',
    },
  ],
}

const newReport: LegalityReport = {
  slotId: 'a',
  legal: false,
  severity: 'error',
  report: '',
  checks: [
    {
      identifier: 'Met',
      severity: 'error',
      code: 'new',
      valid: false,
      message: 'new issue',
    },
  ],
}

function makeDetail(overrides: Partial<PokemonDetail> = {}): PokemonDetail {
  return {
    cosmetic: {
      alpha: false,
      height: 0,
      weight: 0,
      scale: 0,
      contest: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      markings: [],
      ribbons: [],
      homeTracker: 0,
      formArgument: 0,
      formArgumentRemain: 0,
      formArgumentElapsed: 0,
      formArgumentMaximum: 0,
      extraBytes: [],
    },
    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    hyperTrainedIvs: {
      hp: false,
      atk: false,
      def: false,
      spa: false,
      spd: false,
      spe: false,
    },
    ivs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    legality: oldReport,
    main: {
      nickname: 'Old',
      pid: 1,
      encryptionConstant: 2,
      isNicknamed: true,
      exp: 0,
      gender: 0,
      language: 2,
      statNature: 0,
      pokerusStrain: 0,
      pokerusDays: 0,
      infected: false,
      cured: false,
    },
    moves: [],
    origin: {},
    plusMoves: [],
    summary: {
      slotId: 'a',
      present: true,
      species: 25,
      speciesName: 'Pikachu',
      form: 0,
      level: 5,
      shiny: false,
      gender: 0,
      nature: 0,
      ability: 1,
      abilityNumber: 0,
      heldItem: 0,
      ball: 4,
      legal: false,
      alpha: false,
      egg: false,
      hasItem: false,
      legalSeverity: 'error',
    },
    trainer: {},
    ...overrides,
  } as unknown as PokemonDetail
}

function renderSelection(api: {
  previewPokemonUpdate: ReturnType<typeof vi.fn>
}) {
  return renderHook(() =>
    usePokemonSelection(
      api as never,
      { sessionId: 'ses-1' },
      'a',
      vi.fn(),
      vi.fn(),
      useDraftStore.getState().setPokemonLegality,
    ),
  )
}

describe('usePokemonSelection legality recheck', () => {
  beforeEach(() => {
    useDraftStore.getState().resetDrafts()
    useDraftStore.setState({
      baseDetails: { a: makeDetail() },
      pokemonDrafts: { a: makeDetail() },
    })
  })

  it('stores a new full legality report even when legal and severity do not change', async () => {
    const api = {
      previewPokemonUpdate: vi.fn().mockResolvedValue(
        makeDetail({
          legality: newReport,
          summary: {
            ...makeDetail().summary,
            legal: false,
            legalSeverity: 'error',
          },
        }),
      ),
    }
    const { result } = renderSelection(api)

    await act(async () => {
      await result.current.recheckSelectedLegality()
    })

    expect(useDraftStore.getState().pokemonLegality.a.report).toEqual(newReport)
    expect(useDraftStore.getState().pokemonDrafts.a.legality).toEqual(oldReport)
  })

  it('refreshes the ribbon list from the recheck without marking the input stale', async () => {
    const ribbons = [
      { id: 2, name: 'Sinnoh Champion', value: false, obtainable: true },
      { id: 3, name: 'Best Friends', value: false, obtainable: true },
    ]
    const preview = makeDetail()
    preview.cosmetic = { ...preview.cosmetic, ribbons }
    const api = { previewPokemonUpdate: vi.fn().mockResolvedValue(preview) }
    const { result } = renderSelection(api)

    await act(async () => {
      await result.current.recheckSelectedLegality()
    })

    const state = useDraftStore.getState()
    expect(state.pokemonDrafts.a.cosmetic.ribbons).toEqual(ribbons)
    expect(state.pokemonLegality.a.status).not.toBe('stale')
  })

  it('ignores an in-flight recheck response when the draft input changes', async () => {
    let resolvePreview: (detail: PokemonDetail) => void = () => {}
    const api = {
      previewPokemonUpdate: vi.fn(
        () =>
          new Promise<PokemonDetail>((resolve) => {
            resolvePreview = resolve
          }),
      ),
    }
    const { result } = renderSelection(api)

    const pending = act(async () => {
      await result.current.recheckSelectedLegality()
    })
    await waitFor(() =>
      expect(useDraftStore.getState().pokemonLegality.a.status).toBe(
        'checking',
      ),
    )

    act(() => {
      result.current.setDraft((current) =>
        current
          ? {
              ...current,
              main: { ...current.main, nickname: 'Changed' },
            }
          : current,
      )
    })
    resolvePreview(makeDetail({ legality: newReport }))
    await pending

    expect(useDraftStore.getState().pokemonLegality.a.report).toEqual(oldReport)
    expect(useDraftStore.getState().pokemonLegality.a.status).toBe('stale')
  })
})

describe('usePokemonSelection shiny preview', () => {
  const female = () => {
    const detail = makeDetail({ effortKind: 'statExp' })
    detail.summary = {
      ...detail.summary,
      species: 158,
      speciesName: 'Totodile',
      gender: 1,
    }
    detail.main = { ...detail.main, gender: 1, pid: 0 }
    return detail
  }
  const shinyMale = () => {
    const detail = female()
    detail.summary = { ...detail.summary, shiny: true, gender: 0 }
    detail.main.gender = 0
    detail.ivs = { hp: 0, atk: 2, def: 10, spa: 10, spd: 10, spe: 10 }
    return detail
  }

  beforeEach(() => {
    useDraftStore.getState().resetDrafts()
    useDraftStore.setState({
      baseDetails: { a: female() },
      pokemonDrafts: { a: female() },
    })
    useDraftStore
      .getState()
      .setReplacementDraft('a', { dataBase64: 'original-encounter' })
  })

  it('applies the actual shiny DVs and gender before export without an inconsistent optimistic draft', async () => {
    let resolvePreview: (detail: PokemonDetail) => void = () => {}
    const api = {
      previewPokemonUpdate: vi.fn(
        () =>
          new Promise<PokemonDetail>((resolve) => {
            resolvePreview = resolve
          }),
      ),
    }
    const { result } = renderSelection(api)

    const pending = result.current.changeDraftShiny(true)
    expect(useDraftStore.getState().pokemonDrafts.a.summary).toMatchObject({
      shiny: false,
      gender: 1,
    })
    expect(useDraftStore.getState().replacementDrafts.a).toBeDefined()
    expect(api.previewPokemonUpdate).toHaveBeenCalledWith(
      'ses-1',
      'a',
      expect.objectContaining({
        shiny: true,
        species: 158,
        ivs: female().ivs,
      }),
    )

    const normalized = shinyMale()
    await act(async () => {
      resolvePreview(normalized)
      expect(await pending).toEqual(normalized)
    })

    const state = useDraftStore.getState()
    expect(state.pokemonDrafts.a).toEqual(normalized)
    expect(state.pokemonDrafts.a.main.gender).toBe(0)
    expect(state.pokemonDrafts.a.ivs.atk).toBe(2)
    expect(state.replacementDrafts.a).toBeUndefined()
    expect(state.pokemonLegality.a.status).toBe('fresh')
    expect(state.baseDetails.a.summary.gender).toBe(1)
  })

  it('also normalizes the DVs when disabling shiny', async () => {
    const original = shinyMale()
    useDraftStore.setState({ pokemonDrafts: { a: original } })
    const normalized = structuredClone(original)
    normalized.summary.shiny = false
    normalized.ivs.spe = 11
    const api = { previewPokemonUpdate: vi.fn().mockResolvedValue(normalized) }
    const { result } = renderSelection(api)

    await act(async () => {
      await result.current.changeDraftShiny(false)
    })

    expect(api.previewPokemonUpdate).toHaveBeenCalledWith(
      'ses-1',
      'a',
      expect.objectContaining({ shiny: false }),
    )
    expect(useDraftStore.getState().pokemonDrafts.a).toEqual(normalized)
  })

  it('keeps the original draft and encounter bytes when the preview fails', async () => {
    const original = useDraftStore.getState().pokemonDrafts.a
    const api = {
      previewPokemonUpdate: vi
        .fn()
        .mockRejectedValue(new Error('Network unavailable')),
    }
    const { result } = renderSelection(api)

    await expect(result.current.changeDraftShiny(true)).rejects.toThrow(
      'Network unavailable',
    )

    expect(useDraftStore.getState().pokemonDrafts.a).toEqual(original)
    expect(useDraftStore.getState().replacementDrafts.a).toBeDefined()
  })

  it('does not overwrite edits made while the shiny preview is pending', async () => {
    let resolvePreview: (detail: PokemonDetail) => void = () => {}
    const api = {
      previewPokemonUpdate: vi.fn(
        () =>
          new Promise<PokemonDetail>((resolve) => {
            resolvePreview = resolve
          }),
      ),
    }
    const { result } = renderSelection(api)
    const pending = result.current.changeDraftShiny(true)
    act(() => {
      result.current.setDraft((current) =>
        current
          ? { ...current, main: { ...current.main, nickname: 'New nickname' } }
          : current,
      )
    })
    await act(async () => {
      resolvePreview(shinyMale())
      expect(await pending).toBeNull()
    })

    const draft = useDraftStore.getState().pokemonDrafts.a
    expect(draft.main.nickname).toBe('New nickname')
    expect(draft.summary).toMatchObject({ shiny: false, gender: 1 })
  })

  it('does not restore a draft after the workspace is reset during the preview', async () => {
    let resolvePreview: (detail: PokemonDetail) => void = () => {}
    const api = {
      previewPokemonUpdate: vi.fn(
        () =>
          new Promise<PokemonDetail>((resolve) => {
            resolvePreview = resolve
          }),
      ),
    }
    const { result } = renderSelection(api)
    const pending = result.current.changeDraftShiny(true)
    act(() => {
      useDraftStore.getState().resetDrafts()
    })
    await act(async () => {
      resolvePreview(shinyMale())
      expect(await pending).toBeNull()
    })
    expect(useDraftStore.getState().pokemonDrafts).toEqual({})
  })
})
