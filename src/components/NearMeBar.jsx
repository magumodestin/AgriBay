import { Button, Form } from 'react-bootstrap'

// Bar shown above the product grids: where we think you are + a way to change it.
// `widened` is true when your town has no listings yet and we are showing your whole province.
export default function NearMeBar({ nm, widened = false }) {
  const core = window.FarmLinkNearMe
  if (!core) return null
  const { town, scope, busy, error } = nm
  const hub = town ? core.hubLabel(town) : ''

  let status = 'See products close to you'
  if (busy) status = 'Finding your location…'
  else if (error) status = error
  else if (town) {
    status = (
      <>
        Showing products near <b>{town.name}</b>
        {hub !== town.name && <> ({hub} area)</>}, {town.province}
      </>
    )
  }

  const scopes = [
    ['town', town ? hub : 'My town'],
    ['province', town ? town.province : 'My province'],
    ['all', 'Everywhere'],
  ]

  return (
    <div className="nm-bar">
      <div className="nm-row">
        <span className="nm-pin" aria-hidden="true">📍</span>
        <span className="nm-status">
          {status}
          {town && widened && !busy && !error && (
            <><br /><span className="nm-note">No listings in {hub} yet, so we're showing {town.province} instead.</span></>
          )}
        </span>
      </div>
      <div className="nm-row nm-controls">
        <button type="button" className="nm-btn" disabled={busy} onClick={nm.locate}>
          {town ? 'Update my location' : 'Use my location'}
        </button>
        <Form.Select
          size="sm"
          className="nm-select w-auto"
          aria-label="Choose your town"
          value={town ? town.name : ''}
          onChange={(e) => e.target.value && nm.setTown(e.target.value)}
        >
          <option value="">Choose your town…</option>
          {core.PROVINCES.map((prov) => (
            <optgroup key={prov} label={prov}>
              {core.TOWNS.filter((t) => t.province === prov)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}
            </optgroup>
          ))}
        </Form.Select>
      </div>
      {town && (
        <div className="nm-row nm-scope">
          {scopes.map(([key, label]) => (
            <button key={key} type="button" className={'nm-chip' + (scope === key ? ' active' : '')} onClick={() => nm.setScope(key)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
