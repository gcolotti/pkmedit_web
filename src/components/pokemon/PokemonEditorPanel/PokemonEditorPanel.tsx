import { memo } from 'react'

import type { PokemonEditorPanelProps } from '../../../core/types/pokemonEditorPanel/pokemonEditorPanel'
import { EditorTabs } from '../../ui/EditorTabs/EditorTabs'
import { PokemonEditor } from '../PokemonEditor/PokemonEditor'
import { PokemonEditorHeader } from '../PokemonEditorHeader/PokemonEditorHeader'

export const PokemonEditorPanel = memo(function PokemonEditorPanel({
  activeTab,
  catalogs,
  draft,
  language,
  onCheck,
  onLegalityGenerated,
  onActiveTabChange,
  onCopyPokemon,
  onFormChange,
  onOpenDetailsAdvanced,
  onOpenLegalityAdvanced,
  onOpenMovesBrowser,
  onOpenTypeChart,
  onPastePokemon,
  onSpeciesChange,
  onShinyChange,
  pokemonClipboard,
  saveGameVersion,
  saveGeneration,
  saveTrainer,
  selectedSlotId,
  selectedLegality,
  sessionId,
  setDraft,
  t,
}: PokemonEditorPanelProps) {
  return (
    <div className="contents xl:flex xl:min-h-0 xl:flex-1 xl:flex-col">
      <PokemonEditorHeader
        draft={draft}
        pokemonClipboard={pokemonClipboard}
        saveGameVersion={saveGameVersion}
        selectedSlotId={selectedSlotId}
        sessionId={sessionId}
        setDraft={setDraft}
        t={t}
        onCopyPokemon={onCopyPokemon}
        onPastePokemon={onPastePokemon}
        onShinyChange={onShinyChange}
      />
      <EditorTabs activeTab={activeTab} t={t} onChange={onActiveTabChange} />
      <PokemonEditor
        activeTab={activeTab}
        catalogs={catalogs}
        draft={draft}
        language={language}
        saveGameVersion={saveGameVersion}
        saveGeneration={saveGeneration}
        saveTrainer={saveTrainer}
        selectedSlotId={selectedSlotId}
        selectedLegality={selectedLegality}
        sessionId={sessionId}
        setDraft={setDraft}
        t={t}
        onCheck={onCheck}
        onLegalityGenerated={onLegalityGenerated}
        onFormChange={onFormChange}
        onOpenDetailsAdvanced={onOpenDetailsAdvanced}
        onOpenLegalityAdvanced={onOpenLegalityAdvanced}
        onOpenMovesBrowser={draft ? onOpenMovesBrowser : undefined}
        onOpenTypeChart={onOpenTypeChart}
        onSpeciesChange={onSpeciesChange}
      />
    </div>
  )
})
