import { JobCard, JobsStatus } from './Jobs.jsx'
import { Portrait, Team, CivilWoman, Manager, Developer } from './art/People.jsx'
import hero from './images/plant-aerial.jpg'
import { FIGURES, PLACES, LEADERS, BENEFITS, AREAS, CONTACT, HIRING, ABOUT, LEARN, WHY, GET_JOB, farmhouse } from './content.js'

const WHO = [
  [CivilWoman, 'Core engineering', 'Freshers and experienced candidates.'],
  [Developer, 'Any stream', 'Candidates who are willing to learn and adapt.'],
  [Manager, 'Ready to explore', 'Candidates who are ready to take risks and try new things.'],
]

export default function Home({ data }) {
  return (
    <>
      <section className="hero" id="home">
        <div className="hero-photo"><img src={hero} alt="Aerial view of the Kannan Infra Projects plant, with crushers, conveyors, stockpiles and trucks" /></div>
        <svg className="arcs" viewBox="0 0 1000 700" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
          <circle className="ring" cx="610" cy="330" r="235" fill="none" stroke="#fdb913" strokeWidth="2.500" strokeDasharray="3 11" />
          <path d="M150 720 Q560 640 1010 330" fill="none" stroke="#fdb913" strokeWidth="5" />
          <path d="M260 720 Q640 660 1010 430" fill="none" stroke="#fff" strokeWidth="2.500" />
        </svg>
        <div className="hero-panel">
          <p className="tag">Knowledge initiative by Kannan Infra</p>
          <h1><span className="outline">GETs</span> Graduate Engineering <span className="gold">Trainees</span></h1>
          <p className="hero-lead">Build your career with us.</p>
          <div className="actions"><a className="button big" href="#register">Apply for the GET programme</a><a className="text-link" href="#about">About the programme</a></div>
        </div>
        <div className="stripe" aria-hidden="true" />
      </section>

      <section className="band" id="about">
        <div className="wrap about">
          <Team />
          <div>
            <h2>Building talent at Kannan Infra Group</h2>
            {ABOUT.map((t) => <p key={t}>{t}</p>)}
            <ul className="ticks">{LEARN.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="knowledge" id="knowledge">
        <img src={farmhouse} alt="Grey Matter farmhouse at night, with a lit pool, patterned block walls and a stone-clad building" loading="lazy" />
        <div>
          <h2>Apply academic knowledge to practical work</h2>
          <p>What you studied should be something you can build. Grey Matter, our concept farmhouse, was built with our own materials, and it shows what classroom ideas look like when they become walls, floors and light.</p>
        </div>
      </section>

      <section className="band pale" id="deliver">
        <div className="wrap">
          <div className="head">
            <h2>What we deliver</h2>
            <p>Since 1990 we have supplied building materials from our own campus near Chennimalai to Erode, Tiruppur and Namakkal districts.</p>
          </div>
          <dl className="figures">{FIGURES.map(([n, t]) => <div key={n}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
          <p className="swipe">Swipe to see more photos</p>
          <div className="places" tabIndex={0} role="group" aria-label="Campus photos">
            {PLACES.map((p) => <figure key={p.title}><img src={p.img} alt={p.alt} loading="lazy" /><figcaption><h3>{p.title}</h3><p>{p.text}</p></figcaption></figure>)}
          </div>
        </div>
      </section>

      <section className="band dark" id="hiring">
        <div className="wrap">
          <div className="head">
            <h2>How the programme works</h2>
            <p>Four steps from your application to your first day.</p>
          </div>
          <ol className="hiring">{HIRING.map(([t, d], i) => <li key={t}><span className="step">Step</span><span className="num">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>

      <section className="band pale" id="why">
        <div className="wrap">
          <div className="head">
            <h2>Why join us?</h2>
            <p>This is the right place to learn and grow, because the work is real and the people who do it are close by.</p>
          </div>
          <div className="why">{WHY.map((w) => <article key={w.title}><img src={w.img} alt={w.alt} loading="lazy" /><div><h3>{w.title}</h3><p>{w.text}</p></div></article>)}</div>
          <dl className="benefits">{BENEFITS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          <p className="note">Benefits depend on the role. HR will confirm yours in the offer.</p>
        </div>
      </section>

      <section className="band dark" id="who">
        <div className="wrap who">
          <div>
            <h2>Who should <span className="gold">apply?</span></h2>
            <p>We look for curiosity and effort first. Tell us what you know and what you want to learn.</p>
            <a className="button big" href="#register">Apply now</a>
          </div>
          <ul>{WHO.map(([Who, t, d]) => <li key={t}><Portrait who={Who} bg="#fbe370" /><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="band" id="job">
        <div className="wrap">
          <div className="head">
            <h2>Job description</h2>
            <p><strong>Graduate Engineering Trainee.</strong> {GET_JOB.summary}</p>
          </div>
          <div className="jd">{GET_JOB.parts.map(([t, items]) => <div key={t}><h3>{t}</h3><ul>{items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
          <div className="page-head openings"><h3>Current openings</h3>{data.jobs.length > 3 && <a className="text-link" href="#jobs">See all {data.jobs.length}</a>}</div>
          <JobsStatus data={data} />
          <div className="job-list">{data.jobs.slice(0, 3).map((j) => <JobCard key={j.id} job={j} />)}</div>
        </div>
      </section>

      <section className="band pale" id="location">
        <div className="wrap location">
          <div>
            <h2>Where to find us</h2>
            <address>{CONTACT.address.map((l) => <span key={l}>{l}</span>)}</address>
            <a className="button" href={CONTACT.map} target="_blank" rel="noreferrer">Open in Google Maps</a>
            <p>{CONTACT.phones.map((n) => <a key={n} href={`tel:${n.replace(/ /g, '')}`}>{n}</a>)}<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          </div>
          <div>
            <h3>Who leads the company</h3>
            <dl>{LEADERS.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>
            <h3 className="part">Places we deliver to</h3>
            <dl>{AREAS.map(([d, t]) => <div key={d}><dt>{d}</dt><dd>{t}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap"><h2>Ready to build your career?</h2><p>Keep your resume and marks ready. The form has seven short steps.</p><a className="button dark big" href="#register">Apply now</a></div>
      </section>
    </>
  )
}
