import type { Translator } from '../../../../core/i18n/i18n/i18n'
import type { EncounterDatabaseSearchRequest } from '../../../../core/types/database/database'
import type { CatalogBundle } from '../../../../core/types/index/index'
import { AnyBooleanSelect } from '../../../ui/AnyBooleanSelect/AnyBooleanSelect'
import { AnyCatalogSelect } from '../../../ui/catalog-select/AnyCatalogSelect/AnyCatalogSelect'
import { CatalogSearchCombobox } from '../../../ui/catalog-select/CatalogSearchCombobox/CatalogSearchCombobox'

export function EncounterGeneralFilters({
  catalogs,
  filters,
  onChange,
  t,
}: {
  catalogs: CatalogBundle
  filters: EncounterDatabaseSearchRequest
  onChange: (filters: EncounterDatabaseSearchRequest) => void
  t: Translator
}) {
  return (
    <div className="grid gap-3">
      <CatalogSearchCombobox
        id="encounter-species"
        entries={catalogs.species}
        label={t('species')}
        clearValue={0}
        emptyLabel={t('any')}
        t={t}
        value={filters.species}
        onChange={(species) => onChange({ ...filters, species })}
      />
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <AnyCatalogSelect
            entries={catalogs.versions}
            label={t('originGame')}
            t={t}
            value={filters.version}
            onChange={(version) => onChange({ ...filters, version })}
          />
        </div>
        <label className="grid w-1/3 min-w-28 gap-1.5">
          <span className="label text-[0.65rem]">{t('gender')}</span>
          <select
            className="field"
            value={filters.criteria.gender}
            onChange={(event) =>
              onChange({
                ...filters,
                criteria: {
                  ...filters.criteria,
                  gender: Number(event.currentTarget.value),
                },
              })
            }
          >
            <option value={-1}>{t('any')}</option>
            <option value={0}>♂ {t('genderMale')}</option>
            <option value={1}>♀ {t('genderFemale')}</option>
            <option value={2}>{t('genderless')}</option>
          </select>
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <AnyBooleanSelect
          label={t('shiny')}
          t={t}
          value={filters.shiny}
          onChange={(shiny) => onChange({ ...filters, shiny })}
        />
        <AnyBooleanSelect
          label={t('egg')}
          t={t}
          value={filters.egg}
          onChange={(egg) => onChange({ ...filters, egg })}
        />
      </div>
    </div>
  )
}
