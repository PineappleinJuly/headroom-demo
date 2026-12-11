import { Button } from '../components/Button'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'

/**
 * "Unsaved changes" prompt shown when leaving a screen with work that is not saved.
 * Closing it (scrim, swipe down, Escape) keeps editing.
 */
export function UnsavedSheet({
  open,
  title,
  text,
  saveLabel,
  canSave = true,
  discardLabel = 'Discard changes',
  onSave,
  onDiscard,
  onClose,
}: {
  open: boolean
  title: string
  text: string
  saveLabel: string
  canSave?: boolean
  discardLabel?: string
  onSave: () => void
  onDiscard: () => void
  onClose: () => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <SheetText>{text}</SheetText>
      <SheetActions>
        {canSave ? (
          <Button onClick={onSave}>{saveLabel}</Button>
        ) : (
          <Button onClick={onClose}>Keep editing</Button>
        )}
        <Button variant="sheetSecondary" onClick={onDiscard}>
          {discardLabel}
        </Button>
      </SheetActions>
    </Sheet>
  )
}

/**
 * Second step before throwing away a whole new job: says what will be lost, with keeping it
 * as the primary action. Closing it (scrim, swipe down, Escape) also keeps it.
 */
export function DiscardJobSheet({
  open,
  name,
  onDiscard,
  onClose,
}: {
  open: boolean
  name: string
  onDiscard: () => void
  onClose: () => void
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Discard this job?">
      <SheetText>
        Everything you entered for {name} will be deleted and nothing is saved to Projects. This can’t be undone.
      </SheetText>
      <SheetActions>
        <Button onClick={onClose}>Keep editing</Button>
        <Button variant="sheetSecondary" onClick={onDiscard}>
          Discard job
        </Button>
      </SheetActions>
    </Sheet>
  )
}
