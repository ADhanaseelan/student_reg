import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import { JobsPage, JobPage } from './Jobs.jsx'
import { useJobs } from './lib/jobs.js'
import RegisterPage from './RegisterPage.jsx'
import logo from './images/logo.jpg'
import { DEMO } from './config.js'
import { CONTACT } from './content.js'

const LINKS = [['about', 'About'], ['deliver', 'What we deliver'], ['why', 'Why join us'], ['who', 'Who should apply'], ['job', 'Job description'], ['location', 'Location']]
const read = () => window.location.hash.slice(1)

export default function App() {
  const [hash, setHash] = useState(read)
  const [menu, setMenu] = useState(false)
  const [choice, setChoice] = useState(null)
  const data = useJobs()
  const apply = (c) => { setChoice(c); window.location.hash = 'register' }
  const jobId = hash.startsWith('job-') ? hash.slice(4) : ''
  const page = hash === 'register' || hash === 'jobs' ? hash : jobId ? 'job' : 'home'
  const registering = page === 'register'
  const [opened, setOpened] = useState(registering)

  useEffect(() => {
    const change = () => { setHash(read()); setMenu(false) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (registering) setOpened(true)
    const target = page === 'home' && hash && document.getElementById(hash)
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash, page, registering])

  return (
    <>
      {DEMO && <p className="demo">Design preview. Nothing you enter here is saved or sent.</p>}
      <header className="site-head" onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false) }}>
        <div className="wrap">
          <a href="#home" className="logo"><img src={logo} alt="Kannan Infra Projects, home" width="696" height="242" /></a>
          <nav id="menu" className={menu ? 'open' : ''} aria-label="Main">{LINKS.map(([id, t]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{t}</a>)}</nav>
          {registering ? <a className="button plain" href="#home"><span className="long">Back to&nbsp;</span><span className="cap">home</span></a> : <a className="button" href="#register">Apply<span className="long">&nbsp;now</span></a>}
          <button type="button" className="menu-button" aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><span /></button>
        </div>
      </header>
      {/* Home and the form stay loaded, so going back to read about KIPI does not clear the form. */}
      <main hidden={page !== 'home'}><Home data={data} /></main>
      {page === 'jobs' && <main><JobsPage data={data} /></main>}
      {page === 'job' && <main><JobPage id={jobId} data={data} onApply={apply} /></main>}
      <main hidden={!registering}>{opened && <RegisterPage choice={choice} jobs={data.jobs} jobsReady={data.state === 'ready'} />}</main>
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
