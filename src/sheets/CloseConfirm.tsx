import { useState } from 'react'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { DiscardJobSheet } from './UnsavedSheet'

/**
 * Close button on steps 1–3. With nothing entered (or nothing changed in a resumed draft) it
 * closes at once; otherwise it asks first (02b-x). Save and close keeps a draft in Projects.
 * Discarding a resumed draft's changes keeps the draft as it was; deleting a draft is a
 * separate, confirmed action in Projects.
 */
export function useCloseFlow() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const [open, setOpen] = useState(false)
  // A new job asks once more before everything entered is thrown away.
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const origin = nav.stack[0]

  const exit = (to = origin) => nav.reset(to)

  const requestClose = () => {
    if (!state.flow?.dirty) {
      exit()
      dispatch({ type: 'discardFlow' })
      return
    }
    setOpen(true)
  }

  const resumed = state.flow?.projectId
    ? state.projects.some((p) => p.id === state.flow!.projectId && p.kind === 'draft')
    : false

  const sheet = (
    <>
      <Sheet open={open} onClose={() => setOpen(false)} title={resumed ? 'Save changes to this draft?' : 'Save your progress?'}>
        <SheetText>
          {resumed
            ? 'If you discard them, the draft stays in Projects as it was.'
            : 'You can come back to finish this assessment later from Projects.'}
        </SheetText>
        <SheetActions>
          <Button
            onClick={() => {
              setOpen(false)
              exit({ name: 'projects' })
              dispatch({ type: 'saveDraft' })
            }}
          >
            Save and close
          </Button>
          <Button
            variant="sheetSecondary"
            onClick={() => {
              setOpen(false)
              if (!resumed) return setConfirmDiscard(true)
              exit()
              dispatch({ type: 'discardFlow' })
            }}
          >
            {resumed ? 'Discard changes' : 'Discard'}
          </Button>
        </SheetActions>
      </Sheet>
      <DiscardJobSheet
        open={confirmDiscard}
        name={state.flow?.form.name.trim() || 'this job'}
        onClose={() => setConfirmDiscard(false)}
        onDiscard={() => {
          setConfirmDiscard(false)
          exit()
          dispatch({ type: 'discardFlow' })
        }}
      />
    </>
  )

  return { requestClose, sheet }
}
