import { useState } from 'react'
import { findAddress } from '../lib/api.js'

const MAX_ERROR = 3000 // metres
const DENIED = 'Location is blocked. Allow location for this site in your browser settings, then try again.'
const FAILED = 'Your location could not be found. Turn on GPS and try again.'
const MARK = { same: 'Same', different: 'Different', empty: 'Not filled', look: 'Check this', unknown: 'Not checked' }

// place is what was found, check compares it with the typed address. Both live in the form, so the result follows every edit.
export default function GetLocation({ place, check, pinOk, away, error, onFound, onFailed, onReplace, onAway }) {
  const [state, setState] = useState({ step: 'idle' })
  const stop = (text) => { setState({ step: 'error', text }); onFailed() }

  const position = (options) => new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options))
  async function find() {
    if (!window.isSecureContext || !navigator.geolocation) return stop('Location works only on the secure (https) website.')
    setState({ step: 'busy', text: 'Finding your location' })
    let pos
    try { pos = await position({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }) } catch (err) {
      if (err.code === 1) return stop(DENIED)
      try { pos = await position({ timeout: 15000, maximumAge: 0 }) } catch (e) { return stop(e.code === 1 ? DENIED : FAILED) }
    }
    const { latitude: lat, longitude: lng, accuracy } = pos.coords
    // Computers without GPS often guess from the internet connection and can be hundreds of kilometres out.
    if (accuracy > MAX_ERROR) return stop(`This device could only guess your position to within ${Math.round(accuracy / 1000)} km, so we did not use it. For an exact check, use a phone with GPS turned on.`)
    setState({ step: 'busy', text: 'Checking your address' })
    const out = await findAddress(lat, lng)
    if (!out.ok) return stop(out.code === 'OFFLINE' ? 'The location check is not available right now.' : 'We found your position but not its address. Try again in a moment.')
    setState({ step: 'done' })
    onFound({ address: out.address, names: out.names || [], text: out.text, lat, lng, accuracy: Math.round(accuracy) })
  }

  const busy = state.step === 'busy'
  const result = check?.result
  return (
    <>
      <div className="locate">
        <button type="button" className="button" onClick={find} disabled={busy}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z" fill="currentColor" /></svg>
          {busy ? state.text : place ? 'Get location again' : 'Get location'}
        </button>
        <p className="hint">Checks that your address matches where you are, and fills empty boxes.</p>
      </div>
      {pinOk && <div className="wide match same" role="status"><strong>Your address matches PIN code {pinOk}</strong><p className="hint">PIN code data: India Post, data.gov.in</p></div>}
      <div className="wide" role="status" hidden={!busy && state.step !== 'error' && !place}>
        {busy && <p className="notice">{state.text}</p>}
        {state.step === 'error' && <p className="notice">{state.text} You can still apply: your address is checked with your PIN code instead.</p>}
        {!busy && place && check && (
          <div className={`match ${result}`}>
            <strong>{{ same: 'Your address matches your location', different: 'Your address does not match your location', incomplete: 'Fill in the empty boxes to finish the check', unknown: 'We could not compare this address' }[result]}</strong>
            <p>Location found: {place.text}</p>
            <table>
              <thead><tr><th scope="col">Detail</th><th scope="col">You typed</th><th scope="col">Location</th><th scope="col">Result</th></tr></thead>
              <tbody>{check.rows.map((r) => <tr key={r.key} className={r.status}><th scope="row">{r.label}</th><td>{r.typed || '-'}</td><td>{r.found || '-'}</td><td>{MARK[r.status]}</td></tr>)}</tbody>
            </table>
            <p className="hint">Accurate to about {place.accuracy > 1000 ? `${(place.accuracy / 1000).toFixed(1)} km` : `${place.accuracy} m`}. Small spelling differences are accepted. The street is not checked, because GPS can be off by a few houses. <a href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`} target="_blank" rel="noreferrer">See it on a map</a></p>
            {result === 'different' && <>
              <p>Correct your address above, or choose one of these:</p>
              <button type="button" className="button plain" onClick={onReplace}>Use the location address</button>
              <label className="check"><input id="locationAway" type="checkbox" checked={away} aria-invalid={error ? true : undefined} aria-describedby={error ? 'location-error' : undefined} onChange={(e) => onAway(e.target.checked)} />My typed address is correct. I am not there right now.</label>
              {error && <p className="error" id="location-error">{error}</p>}
            </>}
          </div>
        )}
      </div>
    </>
  )
}
