import type { Translator } from '../../../../core/i18n/i18n/i18n'
import type {
  CatalogBundle,
  Language,
  PokemonDetail,
} from '../../../../core/types/index/index'
import { isGameBoyFormat } from '../../../../core/utils/gameRules/gameRules'
import { CatalogSelect } from '../../../ui/catalog-select/CatalogSelect/CatalogSelect'
import { TextField } from '../../../ui/TextField/TextField'
import { PokemonStatusFlags } from '../../PokemonStatusFlags/PokemonStatusFlags'
import { PokemonTypeBadges } from '../../PokemonTypeBadges/PokemonTypeBadges'
import { MainTabHeldItemSelect } from '../MainTabHeldItemSelect/MainTabHeldItemSelect'
import { MainTabLevelExpFields } from '../MainTabLevelExpFields/MainTabLevelExpFields'
import { MainTabNatureAbilityFields } from '../MainTabNatureAbilityFields/MainTabNatureAbilityFields'
import { MainTabPidGender } from '../MainTabPidGender/MainTabPidGender'
import { MainTabSpeciesSelect } from '../MainTabSpeciesSelect/MainTabSpeciesSelect'
import { MainTabTeraTypeSelects } from '../MainTabTeraTypeSelects/MainTabTeraTypeSelects'

type Props = {
  catalogs: CatalogBundle
  draft: PokemonDetail
  language: Language
  onFormChange: (form: number) => void
  onOpenTypeChart?: (typeId: number) => void
  onSpeciesChange: (species: number, speciesName: string) => void
  selectedSlotId: string | null
  sessionId: string | null
  showHeldItem: boolean
  t: Translator
  update: (mutate: (copy: PokemonDetail) => void) => void
}

export function MainTabFields({
  catalogs,
  draft,
  language,
  onFormChange,
  onOpenTypeChart,
  onSpeciesChange,
  selectedSlotId,
  sessionId,
  showHeldItem,
  t,
  update,
}: Props) {
  // Natures and abilities arrive in Gen 3; Gen 1-2 Pokémon don't store them.
  const gameBoy = isGameBoyFormat(draft)

  return (
    <>
      <PokemonTypeBadges
        t={t}
        teraType={draft.teraType}
        type1={draft.type1}
        type2={draft.type2}
        onOpenTypeChart={onOpenTypeChart}
      />
      <MainTabPidGender
        draft={draft}
        selectedSlotId={selectedSlotId}
        sessionId={sessionId}
        t={t}
        update={update}
      />
      <MainTabSpeciesSelect
        catalogs={catalogs}
        draft={draft}
        t={t}
        onSpeciesChange={onSpeciesChange}
      />
      <TextField
        label={t('nickname')}
        validationPath="main.nickname"
        value={draft.main.nickname}
        onChange={(value) => update((copy) => (copy.main.nickname = value))}
      />
      <CatalogSelect
        id="form"
        label={t('form')}
        validationPath="form"
        value={draft.summary.form}
        entries={draft.contextCatalogs.forms}
        onChange={onFormChange}
      />
      <CatalogSelect
        id="language-met"
        label={t('pokemonLanguage')}
        validationPath="main.language"
        value={draft.main.language}
        entries={draft.contextCatalogs.languages}
        onChange={(value) => update((copy) => (copy.main.language = value))}
      />
      <MainTabLevelExpFields draft={draft} t={t} update={update} />
      {!gameBoy && (
        <MainTabNatureAbilityFields
          catalogs={catalogs}
          draft={draft}
          language={language}
          t={t}
          update={update}
        />
      )}
      {showHeldItem && (
        <MainTabHeldItemSelect
          catalogs={catalogs}
          draft={draft}
          t={t}
          update={update}
        />
      )}
      <MainTabTeraTypeSelects draft={draft} t={t} update={update} />
      <PokemonStatusFlags
        cured={draft.main.cured}
        infected={draft.main.infected}
        isEgg={draft.origin.isEgg}
        t={t}
        onCuredChange={(v) => update((copy) => (copy.main.cured = v))}
        onInfectedChange={(v) => update((copy) => (copy.main.infected = v))}
        onIsEggChange={(v) => update((copy) => (copy.origin.isEgg = v))}
      />
    </>
  )
}
