import { useCallback, useEffect, useRef, useState } from 'react'
import Field from './components/Field.jsx'
import EducationList, { emptyEducation } from './components/EducationList.jsx'
import ResumeUpload from './components/ResumeUpload.jsx'
import Turnstile from './components/Turnstile.jsx'
import { DEPARTMENTS, DEMO, GENDERS, NEEDS_DEGREE, QUALIFICATIONS, RELOCATE, TURNSTILE_SITE_KEY } from './config.js'
import { validate, checkFile } from './lib/validate.js'
import { registerCandidate } from './lib/api.js'

const blank = () => ({
  firstName: '', fatherName: '', dob: '', gender: '', mobile: '', email: '', address: '',
  highestQualification: '', degree: '', specialization: '', department: '', otherDepartment: '',
  education: [emptyEducation()], introduction: '', skills: '', hasExperience: false, experienceYears: '', experienceDetails: '',
  relocate: '', consent: false, website: '',
})

const STEPS = [
  ['Personal details', ['firstName', 'fatherName', 'dob', 'gender', 'mobile', 'email', 'address']],
  ['Qualification and department', ['highestQualification', 'degree', 'specialization', 'department', 'otherDepartment']],
  ['Education history', ['education']],
  ['About you', ['introduction', 'skills', 'experienceYears', 'experienceDetails']],
  ['Relocation and resume', ['relocate', 'resume']],
  ['Check and submit', ['consent']],
]
const LAST = STEPS.length - 1
const stepOf = (key) => STEPS.findIndex(([, names]) => names.some((n) => key === n || key.startsWith(`${n}.`)))
const niceDate = (iso) => iso.split('-').reverse().join('/')

export default function RegisterPage({ department }) {
  const [form, setForm] = useState(blank)
  const [file, setFile] = useState(null)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(null)
  const [token, setToken] = useState('')
  const [attempt, setAttempt] = useState(0)
  const submissionId = useRef(crypto.randomUUID())
  const heading = useRef(null)
  const moved = useRef(false)
  const dirty = useRef(false)
  const onToken = useCallback((t) => setToken(t), [])

  const clear = (key) => setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== key && !(key === 'education' && k.startsWith('education.')))))
  const set = (name, value) => { dirty.current = true; setForm((f) => ({ ...f, [name]: value })); clear(name); setMessage('') }
  const p = (name) => ({ id: name, value: form[name], error: errors[name], onChange: (v) => set(name, v) })

  useEffect(() => { if (department) setForm((f) => ({ ...f, department: department.name })) }, [department])
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [step, done])
  useEffect(() => {
    const warn = (e) => { if (dirty.current) e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const go = (n) => { moved.current = true; setMessage(''); setStep(n) }
  const showErrors = (found, text) => {
    const first = Math.min(...Object.keys(found).map(stepOf).filter((n) => n >= 0))
    if (Number.isFinite(first) && first !== step) go(first)
    setErrors(found)
    setMessage(text)
    setTimeout(() => {
      const el = document.querySelector('.form [aria-invalid="true"]')
      el?.focus({ preventScroll: true })
      el?.closest('.field, .upload')?.scrollIntoView({ block: 'center' })
    }, 60)
  }
  const count = (n) => (n === 1 ? 'Correct the highlighted detail to continue.' : `Correct the ${n} highlighted details to continue.`)

  async function submit(e) {
    e.preventDefault()
    if (sending) return
    const all = validate(form, file)
    if (step < LAST) {
      const here = Object.fromEntries(Object.entries(all).filter(([k]) => stepOf(k) === step))
      const n = Object.keys(here).length
      return n ? showErrors(here, count(n)) : go(step + 1)
    }
    const n = Object.keys(all).length
    if (n) return showErrors(all, count(n))
    if (TURNSTILE_SITE_KEY && !token) return setMessage('Complete the security check, then submit.')
    setSending(true)
    setMessage('')
    const out = await registerCandidate(form, file, submissionId.current, token)
    setSending(false)
    setToken('')
    setAttempt((a) => a + 1)
    if (!out.ok) return out.fields && Object.keys(out.fields).length ? showErrors(out.fields, out.message) : setMessage(out.message)
    dirty.current = false
    moved.current = true
    setDone({ id: out.candidateId, name: form.firstName.trim() })
  }

  if (done) {
    return (
      <div className="register">
        <div className="wrap done">
          <h1 ref={heading} tabIndex={-1}>You are registered, {done.name}</h1>
          <p>Your Candidate ID</p>
          <p className="candidate-id">{done.id}</p>
          <p>Write it down or take a screenshot. Quote it whenever you contact us about your registration.</p>
          {DEMO && <p className="note">Preview only: nothing was saved or sent.</p>}
          <a className="button dark" href="#home">Back to home</a>
        </div>
      </div>
    )
  }

  const needsDegree = NEEDS_DEGREE.includes(form.highestQualification)
  const review = [
    [0, [['Name', form.firstName], ["Father's name", form.fatherName], ['Date of birth', niceDate(form.dob)], ['Gender', form.gender], ['Mobile', form.mobile], ['Email', form.email], ['Address', form.address]]],
    [1, [['Highest qualification', form.highestQualification], ['Degree', form.degree], ['Specialization', form.specialization], ['Department', form.department === 'Other Departments' ? form.otherDepartment : form.department]]],
    [2, form.education.map((r) => [r.qualification, `${r.institution}, ${r.fromYear} to ${r.toYear}, ${r.score}${r.scoreType === 'CGPA' ? ' CGPA' : '%'}`])],
    [3, [['Introduction', form.introduction], ['Skills', form.skills], ['Experience', form.hasExperience ? `${form.experienceYears} years. ${form.experienceDetails}` : 'Fresher']]],
    [4, [['Willing to relocate', form.relocate], ['Resume', file?.name]]],
  ]

  return (
    <div className="register">
      <div className="wrap register-grid">
        <aside>
          <h1>Candidate registration</h1>
          <ol className="stepper">
            {STEPS.map(([t], i) => (
              <li key={t} className={i < step ? 'past' : i === step ? 'now' : ''} aria-current={i === step ? 'step' : undefined}>
                {i < step ? <button type="button" onClick={() => go(i)} disabled={sending}>{t}</button> : <span>{t}</span>}
              </li>
            ))}
          </ol>
        </aside>

        <form className="form" onSubmit={submit} noValidate>
          <p className="count">Step {step + 1} of {STEPS.length}</p>
          <h2 ref={heading} tabIndex={-1}>{STEPS[step][0]}</h2>

          {step === 0 && <div className="grid">
            <Field label="First name" autoComplete="given-name" maxLength={80} {...p('firstName')} />
            <Field label="Father's name" maxLength={80} {...p('fatherName')} />
            <Field label="Date of birth" type="date" autoComplete="bday" {...p('dob')} />
            <Field label="Gender" options={GENDERS} {...p('gender')} />
            <Field label="Mobile number" type="tel" autoComplete="tel" maxLength={16} hint="10 digits. One registration per number." {...p('mobile')} />
            <Field label="Email address" type="email" autoComplete="email" maxLength={120} {...p('email')} />
            <Field label="Full address with PIN code" wide area rows={3} autoComplete="street-address" maxLength={400} {...p('address')} />
          </div>}

          {step === 1 && <div className="grid">
            <Field label="Highest qualification" wide options={QUALIFICATIONS} {...p('highestQualification')} />
            <Field label="Degree" optional={!needsDegree} placeholder="Such as B.E., Diploma, ITI trade" maxLength={120} {...p('degree')} />
            <Field label="Specialization" optional={!needsDegree} placeholder="Such as Structural Engineering" maxLength={120} {...p('specialization')} />
            <Field label="Preferred department" options={DEPARTMENTS} {...p('department')} />
            {form.department === 'Other Departments' && <Field label="Which department?" maxLength={80} {...p('otherDepartment')} />}
          </div>}

          {step === 2 && <EducationList rows={form.education} errors={errors} onChange={(rows, key) => {
            dirty.current = true
            setForm((f) => ({ ...f, education: rows }))
            setMessage('')
            if (key) clear(key)
          }} />}

          {step === 3 && <div className="grid">
            <Field label="Short introduction" wide area maxLength={1000} hint={`At least 30 characters. ${form.introduction.length} of 1000 used.`} {...p('introduction')} />
            <Field label="Skills" wide placeholder="Such as AutoCAD, machine maintenance, Python" maxLength={500} {...p('skills')} />
            <label className="check wide"><input id="hasExperience" type="checkbox" checked={form.hasExperience} onChange={(e) => set('hasExperience', e.target.checked)} />I have work experience</label>
            {form.hasExperience && <>
              <Field label="Years of experience" inputMode="decimal" maxLength={4} {...p('experienceYears')} />
              <Field label="Experience details" wide area hint="Company, role and what you worked on" maxLength={1500} {...p('experienceDetails')} />
            </>}
          </div>}

          {step === 4 && <>
            <fieldset className="field relocate" aria-describedby={errors.relocate ? 'relocate-error' : undefined}>
              <legend>Are you willing to relocate?</legend>
              <p className="hint">Our campus is at Murugantholuvu, Chennimalai, in Erode district.</p>
              {RELOCATE.map((r) => <label key={r}><input type="radio" name="relocate" checked={form.relocate === r} aria-invalid={errors.relocate ? true : undefined} onChange={() => set('relocate', r)} />{r}</label>)}
              {errors.relocate && <p className="error" id="relocate-error">{errors.relocate}</p>}
            </fieldset>
            <h3 className="sub">Resume</h3>
            <ResumeUpload file={file} error={errors.resume} onFile={(f) => {
              dirty.current = true
              const bad = checkFile(f)
              setFile(bad ? null : f)
              setMessage('')
              setErrors(({ resume, ...rest }) => (bad ? { ...rest, resume: bad } : rest))
            }} />
          </>}

          {step === LAST && <>
            {review.map(([i, rows]) => (
              <section className="review" key={i}>
                <div><h3>{STEPS[i][0]}</h3><button type="button" className="text-link" disabled={sending} aria-label={`Change ${STEPS[i][0]}`} onClick={() => go(i)}>Change</button></div>
                <dl>{rows.filter(([, v]) => v).map(([k, v], n) => <div key={n}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </section>
            ))}
            <div className="field">
              <label className="check">
                <input id="consent" type="checkbox" checked={form.consent} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'consent-error' : undefined} onChange={(e) => set('consent', e.target.checked)} />
                These details are correct. Kannan Infra Projects may store them with my resume and contact me about jobs.
              </label>
              {errors.consent && <p className="error" id="consent-error">{errors.consent}</p>}
            </div>
            {TURNSTILE_SITE_KEY && <Turnstile onToken={onToken} resetKey={attempt} />}
          </>}

          <div className="trap" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label></div>
          <p className="message" role="alert">{message}</p>
          <div className="form-actions">
            {step > 0 && <button type="button" className="button plain" disabled={sending} onClick={() => go(step - 1)}>Back</button>}
            <button className="button" disabled={sending}>{step < LAST ? 'Next' : sending ? 'Submitting, please wait' : 'Submit registration'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
