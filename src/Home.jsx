import { JobCard, JobsStatus } from './Jobs.jsx'
import hero from './images/plant-aerial.jpg'
import { FIGURES, PLACES, INNOVATIONS, LEADERS, JOBS, BENEFITS, AREAS, CONTACT, HIRING, blockTruck } from './content.js'

export default function Home({ data, onApply }) {
  return (
    <>
      <section className="hero" id="home">
        <img src={hero} alt="Aerial view of the Kannan Infra Projects plant, with crushers, conveyors, stockpiles and trucks" />
        <div className="facet a" /><div className="facet b" /><div className="facet c" />
        <div className="hero-panel">
          <h1>Build your career with Kannan Infra Projects</h1>
          <p>We cut the stone, make the sand and mix the concrete that builds Erode, Tiruppur and Namakkal. Come and work with us.</p>
          <div className="actions"><a className="button big" href="#jobs">See openings</a><a className="text-link" href="#register">Register your profile</a></div>
        </div>
      </section>

      <section className="figures" aria-label="Company in numbers">
        <dl className="wrap">{FIGURES.map(([n, t]) => <div key={n}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
      </section>

      <section className="band pale" id="openings">
        <div className="wrap">
          <div className="page-head"><h2>Current openings</h2>{data.jobs.length > 3 && <a className="text-link" href="#jobs">See all {data.jobs.length}</a>}</div>
          <JobsStatus data={data} />
          <div className="job-list">{data.jobs.slice(0, 3).map((j) => <JobCard key={j.id} job={j} />)}</div>
        </div>
      </section>

      <section className="band" id="company">
        <div className="wrap company">
          <div>
            <h2>From our own quarry to your building site</h2>
            <p className="lead">Kannan Infra Projects, also known as KIPIPL and Kannan Blue Metals, has supplied construction materials since 1990.</p>
            <p>One campus near Chennimalai does the whole job. We quarry blue metal, crush it, make M-sand and P-sand, produce ready mix concrete and press solid blocks. Our own trucks then take them to customers.</p>
          </div>
          <div className="leaders">
            <h3>Who leads the company</h3>
            <ul>{LEADERS.map(([n, t]) => <li key={n}><strong>{n}</strong><span>{t}</span></li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band pale" id="campus">
        <div className="wrap">
          <h2>The campus you would work on</h2>
          <div className="places">
            {PLACES.map((p) => <figure key={p.title}><img src={p.img} alt={p.alt} loading="lazy" /><figcaption><h3>{p.title}</h3><p>{p.text}</p></figcaption></figure>)}
          </div>
        </div>
      </section>

      <section className="band" id="achievements">
        <div className="wrap">
          <h2>What we have achieved with technology</h2>
          <div className="innovations">
            {INNOVATIONS.map((p) => <article key={p.title}><img src={p.img} alt={p.alt} loading="lazy" /><div><h3>{p.title}</h3><p>{p.text}</p></div></article>)}
          </div>
        </div>
      </section>

      <section className="band yellow" id="departments">
        <div className="wrap">
          <h2>Find your department</h2>
          <p className="lead">Open a department to see the kind of work it involves. HR will confirm the exact role with you.</p>
          <div className="jobs">
            {Object.entries(JOBS).map(([name, j], i) => (
              <details key={name} name="job" open={i === 0}>
                <summary><h3>{name}</h3><span>{j.sum}</span></summary>
                <div className="job">
                  <div><h4>What you would do</h4><ul>{j.do.map((d) => <li key={d}>{d}</li>)}</ul></div>
                  <div><h4>Useful skills</h4><p>{j.fit}</p></div>
                  <button type="button" className="button dark" onClick={() => onApply({ department: name })}>Register for this department</button>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band pale" id="hiring">
        <div className="wrap">
          <h2>What happens after you apply</h2>
          <ol className="hiring">{HIRING.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
          <p className="lead">Students and freshers are welcome. Final-year students can apply now and tell us when they graduate.</p>
        </div>
      </section>

      <section className="band" id="benefits">
        <div className="wrap benefits">
          <img src={blockTruck} alt="A Kannan crane truck loading stacks of K Blocks" loading="lazy" />
          <div>
            <h2>What you get when you join</h2>
            <dl>{BENEFITS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
            <p className="note">Benefits depend on the role. HR will confirm yours in the offer.</p>
          </div>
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
          <div><h3>Places we deliver to</h3><dl>{AREAS.map(([d, t]) => <div key={d}><dt>{d}</dt><dd>{t}</dd></div>)}</dl></div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap"><h2>Ready to join us?</h2><p>Keep your resume and marks ready. The form has seven short steps.</p><a className="button dark big" href="#register">Register now</a></div>
      </section>
    </>
  )
}
