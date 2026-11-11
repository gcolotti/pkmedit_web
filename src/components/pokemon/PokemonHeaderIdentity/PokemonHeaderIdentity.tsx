import type { ReactNode } from 'react'
import { useMemo } from 'react'

import type { Translator } from '../../../core/i18n/i18n/i18n'
import type { PokemonSummary } from '../../../core/types/pokemon/pokemon'
import { getPokemonSpriteCandidates } from '../../../core/utils/sprites/sprites'
import { SpriteImage } from '../../ui/SpriteImage/SpriteImage'

export function PokemonHeaderIdentity({
  compact = false,
  endAdornment,
  showGender = false,
  slot,
  suffix,
  t,
}: {
  compact?: boolean
  endAdornment?: ReactNode
  showGender?: boolean
  slot: PokemonSummary | null
  suffix?: string
  t: Translator
}) {
  const candidates = useMemo(
    () => (slot ? getPokemonSpriteCandidates(slot) : []),
    [slot],
  )
  const cacheKey = candidates.join('|')

  if (!slot) {
    return (
      <h2
        className={
          compact ? 'min-w-0 text-lg font-black' : 'min-w-0 text-xl font-black'
        }
      >
        {t('noSlot')}
      </h2>
    )
  }

  const gender =
    slot.gender === 0
      ? {
          symbol: '♂',
          label: t('genderMale'),
          className: 'text-sky-600 dark:text-sky-400',
        }
      : slot.gender === 1
        ? {
            symbol: '♀',
            label: t('genderFemale'),
            className: 'text-pink-600 dark:text-pink-400',
          }
        : slot.gender === 2
          ? {
              symbol: '—',
              label: t('genderless'),
              className: 'text-stone-500 dark:text-stone-300/75',
            }
          : null

  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`${compact ? 'h-8 w-8' : 'h-9 w-9'} grid shrink-0 place-items-center overflow-hidden rounded-md bg-white/70 ring-1 ring-stone-200 dark:bg-stone-950/50 dark:ring-stone-800`}
        >
          <SpriteImage
            key={cacheKey}
            alt={t('spriteAlt', { name: slot.speciesName })}
            candidates={candidates}
            className={compact ? 'h-7 w-7' : 'h-8 w-8'}
          />
        </span>
        <h2
          className={`${compact ? 'text-lg' : 'text-xl'} flex min-w-0 items-center gap-1 font-black`}
        >
          <span className="truncate">{slot.speciesName}</span>
          {showGender && gender ? (
            <span
              aria-label={gender.label}
              className={`shrink-0 ${gender.className}`}
              role="img"
              title={gender.label}
            >
              {gender.symbol}
            </span>
          ) : null}
          {suffix ? (
            <span className="shrink-0 text-stone-500 dark:text-stone-300/75">
              {suffix}
            </span>
          ) : null}
        </h2>
      </div>
      {endAdornment}
    </div>
  )
}
