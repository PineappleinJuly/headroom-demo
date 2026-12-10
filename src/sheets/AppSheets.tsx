// Small bottom sheets used from the Home and Projects tabs.

import { Button } from '../components/Button'
import { Sheet, SheetActions, SheetText } from '../components/Sheet'
import { useNav } from '../app/navigator'
import { useStore } from '../app/store'

/** Avatar → profile and settings are not part of this demo; it offers the demo controls instead. */
export function DemoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useStore()
  const nav = useNav()
  return (
    <Sheet open={open} onClose={onClose} title="Demo settings">
      <SheetText>
        Profile and settings are not part of this demo. You can start the demo again from the beginning, or see how
        Home looks without a connected Relay account.
      </SheetText>
      <SheetActions>
        <Button
          onClick={() => {
            onClose()
            dispatch({ type: 'reset' })
            nav.reset({ name: 'home' })
          }}
        >
          Reset demo
        </Button>
        <Button
          variant="sheetSecondary"
          onClick={() => {
            onClose()
            dispatch({ type: 'setConnected', connected: !state.connected })
            nav.reset({ name: 'home' })
          }}
        >
          {state.connected ? 'Show Relay not connected' : 'Connect Relay account'}
        </Button>
      </SheetActions>
    </Sheet>
  )
}

/** "Add a new job" without a connected account asks to connect first (01d). */
export function ConnectFirstSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title="Connect Relay first">
      <SheetText>Headroom checks a new job against your current cash, so it needs your Relay account first.</SheetText>
      <SheetActions>
        <Button
          onClick={() => {
            dispatch({ type: 'setConnected', connected: true })
            onClose()
          }}
        >
          Connect Relay account
        </Button>
        <Button variant="sheetSecondary" onClick={onClose}>
          Not now
        </Button>
      </SheetActions>
    </Sheet>
  )
}
