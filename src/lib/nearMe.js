import { useCallback, useEffect, useMemo, useState } from 'react'

// The matching logic lives in /public/near-me.js (shared with the guest browse page).
// It is loaded by app/index.html and exposed as window.FarmLinkNearMe.
const core = () => window.FarmLinkNearMe

export function useNearMe() {
  const [state, setState] = useState(() => core()?.load() ?? { town: null, scope: 'town', manual: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const town = useMemo(() => (state.town ? core()?.findTown(state.town) ?? null : null), [state.town])

  const update = useCallback((next) => {
    setState(next)
    core()?.save(next)
  }, [])

  const locate = useCallback(() => {
    const nm = core()
    if (!nm) return
    setBusy(true)
    setError('')
    nm.locate().then(
      (c) => {
        const found = nm.nearestTown(c.lat, c.lng).town
        update({ town: found.name, scope: 'town', manual: false })
        setBusy(false)
      },
      (reason) => {
        setError(nm.MESSAGES[reason] || nm.MESSAGES.unavailable)
        setBusy(false)
      },
    )
  }, [update])

  const setTown = useCallback((name) => {
    setError('')
    update({ town: name, scope: 'town', manual: true })
  }, [update])
  const setScope = useCallback((scope) => update({ ...state, scope }), [state, update])

  // If the browser already remembers "allow location" for this site, find the town without asking again.
  useEffect(() => {
    if (state.town) return
    core()?.alreadyAllowed().then((ok) => { if (ok) locate() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // reorder = false keeps the visitor's own sort (cheapest, freshest...) instead of nearest-first.
  const rank = useCallback(
    (products, reorder = true) => core()?.rank(products, town, state.scope, reorder) ?? { list: products, scope: 'all', widened: false },
    [town, state.scope],
  )

  return { town, scope: state.scope, busy, error, locate, setTown, setScope, rank }
}
