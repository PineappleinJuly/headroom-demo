import { useState } from 'react'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'
import { Button } from '../components/Button'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'

/**
 * Close button on steps 1–3. With nothing entered it closes at once; otherwise it
 * asks "Save your progress?" (02b-x). Save and close keeps a draft in Projects.
 */
export function useCloseFlow() {
  const { state, dispatch } = useStore()
  const nav = useNav()
  const [open, setOpen] = useState(false)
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

  const sheet = (
    <Sheet open={open} onClose={() => setOpen(false)} title="Save your progress?">
      <SheetText>You can come back to finish this assessment later from Projects.</SheetText>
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
            exit()
            dispatch({ type: 'discardFlow' })
          }}
        >
          Discard
        </Button>
      </SheetActions>
    </Sheet>
  )

  return { requestClose, sheet }
}
