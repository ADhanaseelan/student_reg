import { checkPin } from './matchPlace.js'

// One small file per first two digits, loaded only when a PIN code is typed. Nothing is sent anywhere.
const files = import.meta.glob('../data/pins/*.json', { import: 'default' })

// Returns the PIN codes of that region. When the file cannot be loaded the check is skipped, so nobody is blocked by a bad connection.
export async function lookUpPin(pin) {
  if (!/^[1-9]\d{5}$/.test(pin)) return null
  const load = files[`../data/pins/${pin.slice(0, 2)}.json`]
  try { return { pin, list: load ? await load() : {} } } catch { return null }
}
export const pinResult = (form, data) => (data && data.pin === form.pin.trim() ? checkPin(form, data.list) : null)
