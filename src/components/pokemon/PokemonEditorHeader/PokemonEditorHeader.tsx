import { ClipboardPaste, Copy } from 'lucide-react'
import { useState } from 'react'

import type { I18nKey } from '../../../core/i18n/i18n/i18n'
import type { PokemonEditorPanelProps } from '../../../core/types/pokemonEditorPanel/pokemonEditorPanel'
import {
  isGameBoyFormat,
  supportsAlpha,
} from '../../../core/utils/gameRules/gameRules'
import { PokemonHeaderIdentity } from '../PokemonHeaderIdentity/PokemonHeaderIdentity'
import { PokemonTraitControls } from '../PokemonTraitIndicators/PokemonTraitIndicators'

type Props = Pick<
  PokemonEditorPanelProps,
  | 'draft'
  | 'onCopyPokemon'
  | 'onPastePokemon'
  | 'onShinyChange'
  | 'pokemonClipboard'
  | 'saveGameVersion'
  | 'selectedSlotId'
  | 'sessionId'
  | 'setDraft'
  | 't'
>

export function PokemonEditorHeader({
  draft,
  onCopyPokemon,
  onPastePokemon,
  onShinyChange,
  pokemonClipboard,
  saveGameVersion,
  selectedSlotId,
  sessionId,
  setDraft,
  t,
}: Props) {
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{
    slotId: string | null
    sessionId: string | null
    message: I18nKey
    error: boolean
    gender?: number
  } | null>(null)
  const btnClass =
    'grid h-9 w-9 place-items-center rounded-md border transition disabled:cursor-not-allowed disabled:opacity-50 border-black/15 text-stone-500 hover:bg-black/5 dark:border-white/15 dark:text-stone-400 dark:hover:bg-white/5'

  async function changeShiny(shiny: boolean) {
    if (!draft || busy) return
    setBusy(true)
    setFeedback(null)
    const notice = (message: I18nKey, error: boolean, gender?: number) =>
      setFeedback({ slotId: selectedSlotId, sessionId, message, error, gender })
    try {
      const next = await onShinyChange(shiny)
      if (!next) {
        notice('shinyPreviewChanged', true)
      } else if (
        isGameBoyFormat(draft) &&
        next.summary.gender !== draft.summary.gender
      ) {
        notice('shinyGenderChangedHint', false, next.summary.gender)
      }
    } catch {
      notice('shinyPreviewFailed', true)
    } finally {
      setBusy(false)
    }
  }

  const currentFeedback =
    feedback?.slotId === selectedSlotId && feedback?.sessionId === sessionId
      ? feedback
      : null

  return (
    <div aria-busy={busy} className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <PokemonHeaderIdentity showGender slot={draft?.summary ?? null} t={t} />
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <button
              aria-label={t('copyPokemon')}
              className={btnClass}
              disabled={!draft || busy}
              title={t('copyPokemon')}
              type="button"
              onClick={onCopyPokemon}
            >
              <Copy aria-hidden="true" size={16} />
            </button>
            <button
              aria-label={t('pastePokemon')}
              className={btnClass}
              disabled={!draft || !pokemonClipboard || busy}
              title={t('pastePokemon')}
              type="button"
              onClick={onPastePokemon}
            >
              <ClipboardPaste aria-hidden="true" size={16} />
            </button>
          </div>
          <PokemonTraitControls
            alpha={draft?.cosmetic.alpha ?? false}
            disabled={!draft || !sessionId || !selectedSlotId || busy}
            shiny={draft?.summary.shiny ?? false}
            supportsAlpha={supportsAlpha(saveGameVersion)}
            t={t}
            onAlphaChange={(value) =>
              setDraft((current) =>
                current
                  ? {
                      ...current,
                      summary: { ...current.summary, alpha: value },
                      cosmetic: { ...current.cosmetic, alpha: value },
                    }
                  : current,
              )
            }
            onShinyChange={(value) => void changeShiny(value)}
          />
        </div>
      </div>
      {busy ? (
        <p className="text-xs text-stone-500 dark:text-stone-400" role="status">
          {t('shinyUpdating')}
        </p>
      ) : currentFeedback ? (
        <p
          className={
            currentFeedback.error
              ? 'text-xs text-rose-600 dark:text-rose-300'
              : 'text-xs text-amber-700 dark:text-amber-300'
          }
          role={currentFeedback.error ? 'alert' : 'status'}
        >
          {t(currentFeedback.message, {
            gender:
              currentFeedback.gender === 0
                ? t('genderMale')
                : t('genderFemale'),
          })}
        </p>
      ) : null}
    </div>
  )
}
