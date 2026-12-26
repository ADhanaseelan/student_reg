import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import RegisterPage from './RegisterPage.jsx'
import logo from './images/logo.jpg'
import { DEMO } from './config.js'
import { CONTACT } from './content.js'

const LINKS = [['company', 'Company'], ['campus', 'Campus'], ['departments', 'Departments'], ['benefits', 'Benefits'], ['location', 'Location']]
const read = () => window.location.hash.slice(1)

export default function App() {
  const [hash, setHash] = useState(read)
  const [department, setDepartment] = useState(null)
  const registering = hash === 'register'
  const [opened, setOpened] = useState(registering)

  useEffect(() => {
    const change = () => setHash(read())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (registering) setOpened(true)
    const target = !registering && hash && document.getElementById(hash)
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash, registering])

  return (
    <>
      {DEMO && <p className="demo">Design preview. Nothing you enter here is saved or sent.</p>}
      <header className="site-head">
        <div className="wrap">
          <a href="#home" className="logo"><img src={logo} alt="Kannan Infra Projects, home" width="696" height="242" /></a>
          <nav aria-label="Main">{LINKS.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav>
          {registering ? <a className="button plain" href="#home">Back to home</a> : <a className="button" href="#register">Register now</a>}
        </div>
      </header>
      {/* Both pages stay loaded, so going back to read about KIPI does not clear the form. */}
      <main hidden={registering}><Home onApply={(name) => { setDepartment({ name }); window.location.hash = 'register' }} /></main>
      <main hidden={!registering}>{opened && <RegisterPage department={department} />}</main>
      <footer>
        <div className="wrap">
          <p><strong>Kannan Infra Projects India Pvt. Ltd.</strong><br />{CONTACT.address.slice(1).join(', ')}</p>
          <p>{CONTACT.phones.join(' or ')}<br />{CONTACT.email}</p>
          <p>© {new Date().getFullYear()} KIPIPL<br /><a href="https://www.kipipl.com">www.kipipl.com</a></p>
        </div>
      </footer>
    </>
  )
}
