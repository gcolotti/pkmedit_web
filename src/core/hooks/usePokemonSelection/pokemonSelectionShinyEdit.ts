import type { ApiClient } from '../../services/api/api'
import { selectedDetail } from '../../services/draftSelection/draftSelection'
import {
  buildPokemonLegalityInputKey,
  buildPokemonPayload,
} from '../../services/pokemonPayload/pokemonPayload'
import { useDraftStore } from '../../state/draftStore/draftStore'
import type { DraftState } from '../../state/draftStoreTypes/draftStoreTypes'
import type { PokemonDetail } from '../../types/index/index'
import { writeSelectedLegality } from './pokemonSelectionLegalityCache'

export async function previewShinyEdit(input: {
  api: ApiClient
  baseDetails: Record<string, PokemonDetail>
  clearReplacementDraft: (id: string) => void
  drafts: Record<string, PokemonDetail>
  saveTrainerLanguage?: number | null
  selectedSlotId: string | null
  setDrafts: DraftState['setPokemonDrafts']
  setDraftViolations: DraftState['setDraftViolations']
  setPokemonLegality: DraftState['setPokemonLegality']
  shiny: boolean
  summary: { sessionId: string } | null
}): Promise<PokemonDetail | null> {
  const slotId = input.selectedSlotId
  if (!slotId || !input.summary) return null
  const original = selectedDetail(slotId, input.drafts, input.baseDetails)
  if (!original) return null

  const inputKey = buildPokemonLegalityInputKey(
    original,
    input.saveTrainerLanguage,
  )
  const preview = await input.api.previewPokemonUpdate(
    input.summary.sessionId,
    slotId,
    {
      ...buildPokemonPayload(original, input.saveTrainerLanguage),
      shiny: input.shiny,
    },
  )

  let applied = false
  input.setDrafts((current) => {
    const latest =
      current[slotId] ?? useDraftStore.getState().baseDetails[slotId]
    if (
      !latest ||
      buildPokemonLegalityInputKey(latest, input.saveTrainerLanguage) !==
        inputKey
    )
      return current
    applied = true
    return { ...current, [slotId]: preview }
  })
  if (!applied) return null

  input.clearReplacementDraft(slotId)
  input.setDraftViolations([])
  writeSelectedLegality(
    slotId,
    preview,
    buildPokemonLegalityInputKey(preview, input.saveTrainerLanguage),
    input.setPokemonLegality,
  )
  return preview
}
