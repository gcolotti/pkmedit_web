import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Translator } from '../../../core/i18n/i18n/i18n'
import type { SaveSummary } from '../../../core/types/index/index'
import { SavesPanel } from './SavesPanel'

vi.mock('../../pokemon/SummaryPanel/SummaryPanel', () => ({
  SummaryPanel: () => null,
}))
vi.mock('../DraftChangesPanel/DraftChangesPanel', () => ({
  DraftChangesPanel: () => null,
}))

const t = ((key: string) => key) as Translator

const summary = (supportsZipExport: boolean) =>
  ({
    sessionId: 's',
    fileName: 'Cristal.dat',
    context: 'Gen2',
    saveExtension: '.sav',
    usesZipContainer: false,
    supportsZipExport,
  }) as SaveSummary

const renderPanel = (value: SaveSummary) =>
  render(
    <SavesPanel
      allowIllegalChanges={false}
      changes={[]}
      saves={[]}
      selectedSave=""
      summary={value}
      t={t}
      violations={[]}
      onAllowIllegalChangesChange={vi.fn()}
      onCheckDraft={vi.fn()}
      onOpenSelectedSave={vi.fn()}
      onRevertAll={vi.fn()}
      onRevertChange={vi.fn()}
      onSelectedSaveChange={vi.fn()}
      onUploadFile={vi.fn()}
      onWrite={vi.fn()}
      onWriteZip={vi.fn()}
    />,
  )

describe('SavesPanel', () => {
  // A JKSV ZIP renamed to .dat broke a 3DS Virtual Console Crystal save.
  it('hides Export ZIP for saves that cannot load a ZIP container', () => {
    renderPanel(summary(false))

    expect(screen.getByRole('button', { name: 'export' })).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'exportZip' }),
    ).not.toBeInTheDocument()
  })

  it('offers Export ZIP for Switch saves', () => {
    renderPanel(summary(true))

    expect(
      screen.getByRole('button', { name: 'exportZip' }),
    ).toBeInTheDocument()
  })
})
