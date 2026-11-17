# Pokémon editing: gender, shiny and trainers

Updated November 11, 2026. [Documentation index](README.md).

## Database gender

The Pokémon preview title displays gender between the name and `(preview)`:
blue `♂`, pink `♀`, or a neutral `—` for genderless Pokémon. This applies to
encounter and Pokémon mystery gift previews. The editor header uses the same
identity component. Accessible labels and tooltips are translated into English,
Spanish and Japanese; color is not the only indication of gender.

In Encounters → General, Origin Game and Gender share a row at roughly 2:1.
Gender keeps a minimum width on narrow screens. Species occupies its own row.

The filter uses the existing `criteria.gender` field:

| Selection  | API value |
| ---------- | --------- |
| Any        | `-1`      |
| Male       | `0`       |
| Female     | `1`       |
| Genderless | `2`       |

Changing gender preserves the other criteria. A result preview receives the
search used to obtain that result, including gender; pagination also preserves
the filters. The generated Pokémon's `summary.gender` drives the preview icon.
The backend filters incompatible encounters and verifies gender after generation.

See the [backend guide](../../pkmedit_backend/docs/pokemon-editing.md) for request
bodies and game constraints. These changes reuse the existing API schema.

## Manual shiny changes

The shiny action submits the complete current Pokémon draft to
`POST /api/saves/{sessionId}/pokemon/{slotId}/preview`, with the requested
`shiny` value. After the response, the editor replaces the draft with the
normalized Pokémon, including gender, DVs/IVs, stats and legality. The button
shows a pending state while the preview is running.

A failed preview leaves the draft and any pending replacement intact. A stale
response cannot overwrite edits made during the request or restore a discarded
workspace. Once applied, the normalized detail replaces the pending binary
replacement and becomes the draft used for export. The original save remains
unchanged until the client requests an exported copy.

### Crystal Totodile

In Generation II, gender and shiny status share the same DVs. A female Totodile
requires Attack DV `0` or `1`; a shiny Pokémon requires Attack DV
`2`, `3`, `6`, `7`, `10`, `11`, `14` or `15`, plus Defense, Speed and Special
DVs of `10`. A female shiny Totodile cannot be represented in Crystal.

Enabling shiny on a female Totodile therefore produces a male Pokémon. The
editor immediately displays the actual result and an explanatory notice before
export. Disabling shiny does not restore the previous DVs or gender. Searching
Crystal encounters with both Female and Shiny returns no compatible results.
This restriction concerns the Generation II format; it is not a restriction on
Totodile in every generation.

## Original trainer and handling trainer

HT support follows the **target save generation**, not the origin game of the
Pokémon. A Pokémon originating in Crystal can have HT data after transfer into
a modern format.

| Target save                        | OT name             | HT name / current handler   |
| ---------------------------------- | ------------------- | --------------------------- |
| Generations I–V, including Crystal | Editable and stored | Not stored by these formats |
| Generation VI and later            | Editable and stored | Supported by the format     |

For older formats, Details disables the HT name and OT/HT selector, displays
OT as current, explains the format limit, shows HT language as unset and hides
HT friendship. Entering a name in an unsupported HT field cannot make that
format retain it. To name the trainer in Crystal, edit OT.

For supported formats, entering an HT name and selecting HT are separate edits.
When HT is current, its language follows the save trainer's language; the
language field is read-only. Clearing the HT name clears its dependent trainer
fields and returns the current handler to OT (`0`; HT is `1`).

The generation comes from the save summary and is passed through the editor to
the Details controls. Do not infer HT support from `origin.version`.

## Verification

Run from the web repository root:

```sh
npm test
npm run build
npm run lint
```

Regression coverage includes
[database request bodies](../src/core/services/databaseApi/databaseApi.test.ts),
[default filters](../src/core/utils/database/defaults/defaults.test.ts),
[shiny preview, failures and stale responses](../src/core/hooks/usePokemonSelection/usePokemonSelection.test.ts),
[format-specific trainer controls](../src/components/pokemon/details/DetailsGroup/DetailsGroup.test.tsx)
and [HT language synchronization](../src/core/services/handlingTrainerLanguage/handlingTrainerLanguage.test.ts).

For end-to-end checks, use copies of saves: search a female Crystal Totodile,
inspect its preview, enable shiny, export and reopen. The displayed and reopened
Pokémon must both be shiny male. In Crystal, OT `Guille` must survive while HT
remains empty/current handler `0`. In a supported modern save such as Brilliant
Diamond, HT `Guille` with current handler `1` must survive export and reopening.
Also inspect narrow layouts, light/dark themes and translated labels.

The functional run recorded on November 9, 2026 passed 994 tests in 98 files,
plus build and lint. The export/reopen scenarios above were also checked.
These dated results are not a fresh functional run for this documentation update.
