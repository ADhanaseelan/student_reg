import test from 'node:test'
import assert from 'node:assert/strict'
import { samePlace, compareAddress } from '../src/lib/matchPlace.js'
import { loadBackend } from './gas-mock.mjs'

test('spelling variations of one place are the same', () => {
  for (const [a, b] of [['Erode', 'erodu'], ['ERODE', 'Erode District'], ['Trichy', 'Tiruchirappalli'], ['Kovai', 'Coimbatore'], ['Bangalore', 'Bengaluru'], ['Tirupur', 'Tiruppur'], ['Periyarnagar', 'Periyar Nagar'], ['Chennimalai', 'Chenimalai'], ['Thanjavoor', 'Thanjavur'], ['Perundurai', 'Perunthurai'], ['Kozhikode', 'Calicut'], ['Gobichettipalayam', 'Gobichettipalaiyam'], ['Namakkal', 'Namakal']]) assert.ok(samePlace(a, b), `${a} / ${b}`)
})
test('different places are different', () => {
  for (const [a, b] of [['Erode', 'Salem'], ['Karur', 'Kadayur'], ['Chennai', 'Chennimalai'], ['Madurai', 'Madras'], ['Nagar', 'Periyar Nagar'], ['Theni', 'Thane'], ['Coimbatore', 'Cuddalore'], ['Gandhi Nagar', 'Periyar Nagar'], ['Trichy', 'Thrissur'], ['', 'Erode'], ['Tirunelveli', 'Tiruvallur'], ['Salem', 'Palem']]) assert.ok(!samePlace(a, b), `${a} / ${b}`)
})

const place = { accuracy: 20, text: 'Chennimalai, Tamil Nadu 638051', names: ['Chennimalai', 'Perundurai', 'Erode'], address: { currentCity: 'Perundurai', street: '', area: '', town: 'Chennimalai', state: 'Tamil Nadu', pin: '638051' } }
const form = (o) => ({ currentCity: 'Erode', street: '1 A Street', area: 'Main road', town: 'Chenimalai', state: 'Tamil Nadu', pin: '638051', ...o })
const result = (o, p) => compareAddress(form(o), { ...place, ...p }).result
test('whole address check', () => {
  assert.equal(result(), 'same')
  assert.equal(result({ pin: '638001' }), 'different')
  assert.equal(result({ pin: '638052' }, { accuracy: 1500 }), 'same')
  assert.equal(result({ pin: '600001' }, { accuracy: 1500 }), 'different')
  assert.equal(result({ town: 'Salem' }), 'different')
  assert.equal(result({ state: 'Kerala' }), 'different')
  assert.equal(result({ town: '' }), 'incomplete')
  assert.equal(result({}, { names: [], address: { currentCity: '', street: '', area: '', town: '', state: 'Tamil Nadu', pin: '' } }), 'unknown')
})
test('the lookup returns every name of the place', () => {
  const out = loadBackend().post({ action: 'locate', lat: 11.3, lng: 77.7 })
  assert.deepEqual(out.names, ['Periyar Nagar', 'Erode'])
})
