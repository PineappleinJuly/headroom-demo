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

const SAMPLE_NOTE =
  'This demo cannot connect to a real Relay account. It uses a sample business instead: $42,000 in cash, a $10,000 reserve and three active jobs.'

/** "Connect Relay account" on Home: the demo explains it uses sample data instead of a real connection. */
export function ConnectDemoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title="Connecting is not part of this demo">
      <SheetText>{SAMPLE_NOTE}</SheetText>
      <SheetActions>
        <Button
          onClick={() => {
            dispatch({ type: 'setConnected', connected: true })
            onClose()
          }}
        >
          Use sample account
        </Button>
        <Button variant="sheetSecondary" onClick={onClose}>
          Not now
        </Button>
      </SheetActions>
    </Sheet>
  )
}

/**
 * "Add a new job" without a connected account asks to connect first (01d). Using the sample
 * account carries on into the new job (onConnected).
 */
export function ConnectFirstSheet({
  open,
  onClose,
  onConnected,
}: {
  open: boolean
  onClose: () => void
  onConnected: () => void
}) {
  const { dispatch } = useStore()
  return (
    <Sheet open={open} onClose={onClose} title="Connect Relay first">
      <SheetText>
        Headroom checks a new job against your current cash, so it needs your Relay account first. {SAMPLE_NOTE}
      </SheetText>
      <SheetActions>
        <Button
          onClick={() => {
            dispatch({ type: 'setConnected', connected: true })
            onClose()
            onConnected()
          }}
        >
          Use sample account
        </Button>
        <Button variant="sheetSecondary" onClick={onClose}>
          Not now
        </Button>
      </SheetActions>
    </Sheet>
  )
}
