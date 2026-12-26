import { useState } from 'react'
import { findAddress } from '../lib/api.js'

const MAX_ERROR = 3000 // metres
const DENIED = 'Location is blocked. Allow location for this site in your browser settings, or type your address.'
const FAILED = 'Your location could not be found. Turn on GPS and try again, or type your address.'

// onAddress receives the detected address and returns true if some typed fields were left as they are.
export default function GetLocation({ onAddress }) {
  const [state, setState] = useState({ step: 'idle' })

  const position = (options) => new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options))
  async function find() {
    if (!window.isSecureContext || !navigator.geolocation) return setState({ step: 'error', text: 'Location works only on the secure (https) website. Please type your address.' })
    setState({ step: 'busy', text: 'Finding your location' })
    let pos
    try { pos = await position({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }) } catch (err) {
      if (err.code === 1) return setState({ step: 'error', text: DENIED })
      try { pos = await position({ timeout: 15000, maximumAge: 0 }) } catch (e) { return setState({ step: 'error', text: e.code === 1 ? DENIED : FAILED }) }
    }
    const { latitude: lat, longitude: lng, accuracy } = pos.coords
    // Computers without GPS often guess from the internet connection and can be hundreds of kilometres out.
    if (accuracy > MAX_ERROR) return setState({ step: 'error', text: `This device could only guess your position to within ${Math.round(accuracy / 1000)} km, so we did not use it. Try on a phone with GPS turned on, or type your address.` })
    setState({ step: 'busy', text: 'Finding your address' })
    const out = await findAddress(lat, lng)
    const place = { lat, lng, accuracy: Math.round(accuracy) }
    if (!out.ok) {
      return setState({ step: 'done', ...place, text: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, note: out.code === 'OFFLINE' ? 'The address lookup is not available right now. Please type your address.' : 'We found your position but not its address. Please type your address.' })
    }
    setState({ step: 'done', ...place, text: out.text, address: out.address, kept: onAddress(out.address, false) })
  }

  return (
    <>
      <div className="locate">
        <button type="button" className="button plain" onClick={find} disabled={state.step === 'busy'}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z" fill="currentColor" /></svg>
          {state.step === 'done' ? 'Get location again' : 'Get location'}
        </button>
        <p className="hint">Fills in the address for you. Your GPS position is not saved.</p>
      </div>
      <div className="wide" role="status" hidden={state.step === 'idle'}>
        {state.step === 'busy' && <p className="notice">{state.text}</p>}
        {state.step === 'error' && <p className="error">{state.text}</p>}
        {state.step === 'done' && (
          <div className="notice">
            <strong>Detected location</strong>
            <p>{state.text}</p>
            <p className="hint">Accurate to about {state.accuracy > 1000 ? `${Math.round(state.accuracy / 1000)} km` : `${state.accuracy} m`}. <a href={`https://www.google.com/maps/search/?api=1&query=${state.lat},${state.lng}`} target="_blank" rel="noreferrer">See it on a map</a></p>
            {state.note ? <p>{state.note}</p> : <p>{state.kept ? 'We filled in the empty fields and kept what you typed.' : 'We filled in your address.'} Check every field, because GPS can be off by a few houses.</p>}
            {state.kept && <button type="button" className="text-link" onClick={() => { onAddress(state.address, true); setState({ ...state, kept: false }) }}>Replace my address with this one</button>}
          </div>
        )}
      </div>
    </>
  )
}
