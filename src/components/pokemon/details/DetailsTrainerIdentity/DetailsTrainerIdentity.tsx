import type { Translator } from '../../../../core/i18n/i18n/i18n'
import type { PokemonTrainer } from '../../../../core/types/pokemon/pokemon'
import { useFieldIssue } from '../../../core/forms/FieldIssueContext/FieldIssueContext'

const fieldClassName = 'field h-9 min-w-0 px-2 py-1 text-sm font-bold'
const labelClassName = 'label truncate text-[0.65rem] leading-none'

export function DetailsTrainerIdentity({
  handlingTrainerSupported,
  onHandlingTrainerNameChange,
  onTrainerChange,
  t,
  trainer,
}: {
  handlingTrainerSupported: boolean
  onHandlingTrainerNameChange: (name: string) => void
  onTrainerChange: (trainer: PokemonTrainer) => void
  t: Translator
  trainer: PokemonTrainer
}) {
  const otIssue = useFieldIssue('trainer.originalTrainerName')
  const htIssue = useFieldIssue('trainer.handlingTrainerName')

  return (
    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
      <label className="grid min-w-0 gap-1">
        <span className={`${labelClassName}${otIssue.labelClassName}`}>
          {t('ot')}
        </span>
        <input
          aria-invalid={otIssue.invalid || undefined}
          className={`${fieldClassName}${otIssue.fieldClassName}`}
          value={trainer.originalTrainerName}
          onChange={(event) =>
            onTrainerChange({
              ...trainer,
              originalTrainerName: event.currentTarget.value,
            })
          }
        />
      </label>
      <label className="grid min-w-0 gap-1">
        <span
          className={`${labelClassName}${handlingTrainerSupported ? htIssue.labelClassName : ''}`}
        >
          {t('ht')}
        </span>
        <input
          aria-invalid={
            (handlingTrainerSupported && htIssue.invalid) || undefined
          }
          className={`${fieldClassName} disabled:cursor-not-allowed disabled:opacity-60${handlingTrainerSupported ? htIssue.fieldClassName : ''}`}
          disabled={!handlingTrainerSupported}
          placeholder={
            handlingTrainerSupported
              ? t('none')
              : t('handlingTrainerUnavailable')
          }
          title={
            handlingTrainerSupported
              ? undefined
              : t('handlingTrainerUnsupportedHint')
          }
          value={handlingTrainerSupported ? trainer.handlingTrainerName : ''}
          onChange={(event) =>
            onHandlingTrainerNameChange(event.currentTarget.value)
          }
        />
      </label>
      {!handlingTrainerSupported ? (
        <p
          className="text-xs text-stone-500 dark:text-stone-400 sm:col-span-2"
          role="note"
        >
          {t('handlingTrainerUnsupportedHint')}
        </p>
      ) : null}
    </div>
  )
}
