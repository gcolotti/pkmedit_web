import type { Translator } from '../../../../core/i18n/i18n/i18n'
import type {
  CatalogBundle,
  Language,
  PokemonDetail,
} from '../../../../core/types/index/index'
import { NatureListbox } from '../../../ui/catalog-select/NatureListbox/NatureListbox'
import { AbilityListbox } from '../../ability/AbilityListbox/AbilityListbox'

type Props = {
  catalogs: CatalogBundle
  draft: PokemonDetail
  language: Language
  t: Translator
  update: (mutate: (copy: PokemonDetail) => void) => void
}

export function MainTabNatureAbilityFields({
  catalogs,
  draft,
  language,
  t,
  update,
}: Props) {
  const contextAbilities = draft.contextCatalogs.abilities
  const abilityEntries = contextAbilities.length
    ? contextAbilities
    : catalogs.abilities

  return (
    <>
      <NatureListbox
        id="nature"
        label={t('nature')}
        suffix="OG"
        validationPath="nature"
        value={draft.summary.nature}
        entries={catalogs.natures}
        t={t}
        onChange={(value) => update((copy) => (copy.summary.nature = value))}
      />
      <NatureListbox
        id="stat-nature"
        label={t('statNature')}
        suffix="OV"
        validationPath="main.statNature"
        value={draft.main.statNature}
        entries={catalogs.natures}
        t={t}
        onChange={(value) => update((copy) => (copy.main.statNature = value))}
      />
      <AbilityListbox
        id="ability"
        label={t('ability')}
        validationPath="ability"
        value={draft.summary.ability}
        entries={abilityEntries}
        contextAbilities={contextAbilities}
        language={language}
        onChange={(value) => {
          update((copy) => {
            copy.summary.ability = value
            const abilityIndex = contextAbilities.findIndex(
              (entry) => entry.id === value,
            )
            if (abilityIndex >= 0) {
              copy.summary.abilityNumber =
                abilityIndex === 2 ? 4 : abilityIndex + 1
            }
          })
        }}
      />
    </>
  )
}
