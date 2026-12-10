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
