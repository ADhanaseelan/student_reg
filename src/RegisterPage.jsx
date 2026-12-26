import { newId } from './lib/id.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import Field, { YesNo } from './components/Field.jsx'
import EducationList, { emptyEducation } from './components/EducationList.jsx'
import ExperienceList, { emptyExperience } from './components/ExperienceList.jsx'
import GetLocation from './components/GetLocation.jsx'
import ResumeUpload from './components/ResumeUpload.jsx'
import Turnstile from './components/Turnstile.jsx'
import { CANDIDATE_TYPES, MAX_PURPOSE, DEPARTMENTS, DEMO, GENDERS, JOIN_BY, NEEDS_DEGREE, QUALIFICATIONS, STATES, TURNSTILE_SITE_KEY } from './config.js'
import { validate, checkFile } from './lib/validate.js'
import { readResume } from './lib/readResume.js'
import { registerCandidate } from './lib/api.js'
import { niceDate } from './lib/jobs.js'

const blank = () => ({
  jobId: '', firstName: '', lastName: '', fatherName: '', dob: '', gender: '', mobile: '', email: '', currentCity: '', street: '', area: '', town: '', state: 'Tamil Nadu', pin: '', relocate: '',
  introduction: '', skills: '', purpose: '', candidateType: '', experienceYears: '', experience: [emptyExperience()],
  highestQualification: '', isStudent: '', gradYear: '', education: [emptyEducation()],
  department: '', otherDepartment: '', siteWork: '', joinBy: '', consent: false, website: '',
})

const STEPS = [
  ['Resume', ['resume']],
  ['Basic details', ['firstName', 'lastName', 'fatherName', 'dob', 'gender', 'mobile', 'email', 'currentCity', 'street', 'area', 'town', 'state', 'pin', 'relocate']],
  ['Professional experience', ['candidateType', 'experienceYears', 'experience', 'highestQualification', 'isStudent', 'gradYear', 'education']],
  ['Skills and purpose', ['introduction', 'skills', 'purpose']],
  ['Job questions', ['jobId', 'department', 'otherDepartment', 'siteWork', 'joinBy']],
  ['Acknowledgement', ['consent']],
  ['Review and submit', []],
]
const FILLED = {
  firstName: 'first name', lastName: 'last name', fatherName: "father's name", dob: 'date of birth', gender: 'gender', mobile: 'mobile number', email: 'email address',
  currentCity: 'current city', street: 'street', area: 'area', town: 'town', state: 'state', pin: 'PIN code', introduction: 'introduction', skills: 'skills', candidateType: 'fresher or experienced', experience: 'work experience', experienceYears: 'years of experience',
  highestQualification: 'highest qualification', isStudent: 'student status', gradYear: 'graduation year', education: 'education history',
}
const LAST = STEPS.length - 1
const stepOf = (key) => STEPS.findIndex(([, names]) => names.some((n) => key === n || key.startsWith(`${n}.`)))
const YEARS = Array.from({ length: 7 }, (_, i) => String(new Date().getFullYear() + i))

// Kept for this browser tab only, so a refresh does not lose the form and a shared computer does not keep it.
const KEY = 'kipi-application'
const load = () => {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY))
    return d?.form ? { form: { ...blank(), ...d.form, consent: false }, reached: d.reached || 0 } : null
  } catch { return null }
}
const save = (d) => { try { d ? sessionStorage.setItem(KEY, JSON.stringify(d)) : sessionStorage.removeItem(KEY) } catch { /* storage is blocked: the form still works */ } }

export default function RegisterPage({ choice, jobs, jobsReady }) {
  const [saved] = useState(load)
  const [form, setForm] = useState(saved?.form || blank)
  const [reached, setReached] = useState(saved?.reached || 0)
  const [file, setFile] = useState(null)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(null)
  const [token, setToken] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [auto, setAuto] = useState(() => new Set()) // fields filled from the resume and not edited since
  const [reading, setReading] = useState('')
  const readCount = useRef(0)
  const submissionId = useRef(newId())
  const heading = useRef(null)
  const moved = useRef(false)
  const onToken = useCallback((t) => setToken(t), [])

  const clear = (key) => setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== key && !(['education', 'experience'].includes(key) && k.startsWith(`${key}.`)))))
  const edited = (name) => setAuto((a) => (a.has(name) ? new Set([...a].filter((n) => n !== name)) : a))
  const set = (name, value) => { setForm((f) => ({ ...f, [name]: value })); clear(name); setMessage(''); edited(name) }
  const p = (name) => ({ auto: auto.has(name), id: name, value: form[name], error: errors[name], onChange: (v) => set(name, v) })

  useEffect(() => { if (choice) setForm((f) => ({ ...f, jobId: choice.jobId || '', department: choice.department || f.department })) }, [choice])
  useEffect(() => { if (!done) save({ form, reached }) }, [form, reached, done])
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [step, done])

  const job = jobs.find((j) => j.id === form.jobId)
  // The job closed after the form was started.
  useEffect(() => { if (jobsReady && form.jobId && !job) setForm((f) => ({ ...f, jobId: '' })) }, [jobsReady, form.jobId, job])
  const go = (n) => { moved.current = true; setMessage(''); setErrors({}); setStep(n); setReached((r) => Math.max(r, n)) }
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

  // Fills empty fields, and fields an earlier resume filled. It never replaces what the candidate typed.
  async function fillFrom(f) {
    const run = ++readCount.current
    setReading('busy')
    const { status, details } = await readResume(f)
    if (run !== readCount.current) return
    const start = blank()
    const open = (name) => auto.has(name) || (name === 'education'
      ? form.education.every((e) => !e.institution && !e.qualification && !e.score)
      : name === 'experience' ? form.experience.every((e) => !e.company && !e.role)
      : !form[name] || (name === 'state' && form.state === start.state))
    const next = {}
    for (const name of auto) next[name] = start[name]
    const names = Object.keys(details).filter((n) => n in start && open(n))
    for (const n of names) next[n] = n === 'education' ? details.education.map((e) => ({ ...emptyEducation(), ...e })) : n === 'experience' ? details.experience.map((e) => ({ ...emptyExperience(), ...e })) : details[n]
    setForm((old) => ({ ...old, ...next }))
    setAuto(new Set(names))
    setReading(status === 'ok' && !names.length ? '' : status)
  }

  // From "Get location". Typed fields are kept unless the candidate asks to replace them.
  function fillAddress(address, replace) {
    const found = Object.entries(address).filter(([, v]) => v)
    const free = (n) => replace || !form[n] || auto.has(n) || n === 'state'
    const use = Object.fromEntries(found.filter(([n]) => free(n)))
    setForm((f) => ({ ...f, ...use }))
    setAuto((a) => new Set([...a].filter((n) => !(n in use))))
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in use))))
    return found.some(([n, v]) => !free(n) && form[n] !== v)
  }

  async function submit(e) {
    e.preventDefault()
    if (sending) return
    const all = validate(form, file)
    if (step < LAST) {
      const here = Object.fromEntries(Object.entries(all).filter(([k]) => stepOf(k) === step && (step !== 2 || form.candidateType || k === 'candidateType')))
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
    save(null)
    moved.current = true
    setDone({ id: out.candidateId, name: form.firstName.trim(), job: job?.title })
    setForm(blank())
    setFile(null)
    setAuto(new Set())
    setReading('')
  }

  if (done) {
    return (
      <div className="wrap page">
        <div className="done">
          <h1 ref={heading} tabIndex={-1}>Thank you, {done.name}. We have your application.</h1>
          {done.job && <p>Applied for: <strong>{done.job}</strong></p>}
          <p>Your Candidate ID</p>
          <p className="candidate-id">{done.id}</p>
          <p>Write it down or take a screenshot. Quote it whenever you contact us about your application.</p>
          {DEMO && <p className="note">Preview only: nothing was saved or sent.</p>}
          <a className="button dark" href="#home">Back to home</a>
        </div>
      </div>
    )
  }

  const all = validate(form, file)
  const complete = (i) => i < LAST && i <= reached && i !== step && !Object.keys(all).some((k) => stepOf(k) === i)
  const review = [
    [0, [['File', file?.name]]],
    [1, [['Name', `${form.firstName} ${form.lastName}`], ["Father's name", form.fatherName], ['Date of birth', niceDate(form.dob)], ['Gender', form.gender], ['Mobile', form.mobile], ['Email', form.email], ['Current city', form.currentCity], ['Address', [form.street, form.area, form.town, `${form.state} ${form.pin}`].filter(Boolean).join(', ')], ['Willing to relocate', form.relocate]]],
    [2, [['Fresher or experienced', form.candidateType === 'Experienced' ? `Experienced, ${form.experienceYears} years` : form.candidateType], ...(form.candidateType === 'Experienced' ? form.experience.map((x) => [x.role, `${x.company}, ${x.fromYear} to ${x.current ? 'present' : x.toYear}`]) : []), ['Highest qualification', form.highestQualification], ['Current student', form.isStudent === 'Yes' ? `Yes, graduating in ${form.gradYear}` : 'No'], ...form.education.map((r) => [r.qualification, `${[r.specialization, r.institution].filter(Boolean).join(', ')}, ${r.fromYear} to ${r.toYear}, ${r.score}${r.scoreType === 'CGPA' ? ' CGPA' : '%'}`])]],
    [3, [['Introduction', form.introduction], ['Skills', form.skills], ['Statement of purpose', form.purpose]]],
    [4, [[job ? 'Job' : 'Department', job ? job.title : form.department === 'Other Departments' ? form.otherDepartment : form.department], ['Can work on site', form.siteWork], ['Can join', form.joinBy]]],
  ]

  return (
    <div className="wrap page">
      <div className="apply-head">
        <p>{job ? 'You are applying for' : 'General registration'}</p>
        <h1>{job ? job.title : 'Register your profile'}</h1>
        {job ? <button type="button" className="text-link" onClick={() => set('jobId', '')}>Register without choosing a job</button> : jobs.length > 0 && <a className="text-link" href="#jobs">Choose a job instead</a>}
      </div>

      <div className="register-grid">
        <nav aria-label="Application steps">
          <ol className="stepper">
            {STEPS.map(([t], i) => (
              <li key={t} className={`${complete(i) ? 'past' : ''}${i === step ? ' now' : ''}`} aria-current={i === step ? 'step' : undefined}>
                {i !== step && i <= reached ? <button type="button" onClick={() => go(i)} disabled={sending}>{t}</button> : <span>{t}</span>}
              </li>
            ))}
          </ol>
        </nav>

        <form className="form" onSubmit={submit} noValidate>
          <div className="form-title">
            <h2 ref={heading} tabIndex={-1}>{STEPS[step][0]}</h2>
            {step < LAST && <p><span className="star">*</span> Required</p>}
          </div>
          <p className="count">Step {step + 1} of {STEPS.length}</p>

          {step === 0 && <>
            {saved && !file && <p className="notice">Your earlier answers are still here. Choose your resume again to continue.</p>}
            <ResumeUpload file={file} error={errors.resume} onFile={(f) => {
              const bad = checkFile(f)
              setFile(bad ? null : f)
              setMessage('')
              setErrors(bad ? { resume: bad } : {})
              if (bad) { readCount.current++; setReading('') } else fillFrom(f)
            }} />
            <div role="status">
              {!file && !reading && <p className="hint fill-hint">Upload a PDF or DOCX and we will fill in the details we find.</p>}
              {reading === 'busy' && <p className="notice fill">Reading your resume</p>}
              {reading === 'ok' && <div className="notice fill"><strong>We filled in these details from your resume:</strong><p>{[...auto].map((n) => FILLED[n]).filter(Boolean).join(', ')}.</p><p>They may not all be right. Check each one in the next steps.</p></div>}
              {reading === 'none' && <p className="notice fill">Your resume is attached, but we could not read its text. It may be a scanned image. Please type your details in the next steps.</p>}
              {reading === 'doc' && <p className="notice fill">Your resume is attached. Details cannot be read from older .doc files, so please type them, or upload a PDF or DOCX instead.</p>}
            </div>
          </>}

          {step === 1 && <div className="grid">
            <Field label="First name" hint="As shown on your government ID" autoComplete="given-name" maxLength={80} {...p('firstName')} />
            <Field label="Last name or initial" hint="As shown on your government ID" autoComplete="family-name" maxLength={80} {...p('lastName')} />
            <Field label="Father's name" wide maxLength={80} {...p('fatherName')} />
            <Field half label="Date of birth" type="date" autoComplete="bday" {...p('dob')} />
            <Field half label="Gender" options={GENDERS} {...p('gender')} />
            <Field label="Mobile number" type="tel" autoComplete="tel" maxLength={16} placeholder="10-digit number" {...p('mobile')} />
            <Field label="Email address" type="email" autoComplete="email" maxLength={120} {...p('email')} />
            <h3 className="wide part">Address</h3>
            <GetLocation onAddress={fillAddress} />
            <Field label="Current city" autoComplete="address-level2" maxLength={80} {...p('currentCity')} />
            <Field label="Street name" placeholder="Door number and street" autoComplete="address-line1" maxLength={200} {...p('street')} />
            <Field label="Area or locality" maxLength={80} {...p('area')} />
            <Field label="Town" maxLength={80} {...p('town')} />
            <Field half label="State" options={STATES} autoComplete="address-level1" {...p('state')} />
            <Field half label="PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={6} {...p('pin')} />
            <YesNo label="Are you willing to relocate?" hint="Our campus is at Chennimalai, in Erode district." {...p('relocate')} />
          </div>}

          {step === 2 && <>
            <YesNo label="Are you a fresher or experienced?" options={CANDIDATE_TYPES} {...p('candidateType')} />
            {form.candidateType === 'Experienced' && <>
              <h3 className="part">Professional experience</h3>
              {auto.has('experience') && <p className="notice edu-note">We filled in these jobs from your resume. Check every line.</p>}
              <div className="grid"><Field label="Total years of experience" inputMode="decimal" maxLength={4} {...p('experienceYears')} /></div>
              <ExperienceList rows={form.experience} errors={errors} onChange={(rows, key) => {
                setForm((f) => ({ ...f, experience: rows }))
                edited('experience')
                setMessage('')
                if (key) clear(key)
              }} />
            </>}
            {form.candidateType && <>
              <h3 className="part">Educational details</h3>
              <div className="grid">
                <Field label="Highest qualification" wide options={QUALIFICATIONS} {...p('highestQualification')} />
                <YesNo label="Are you currently a student?" {...p('isStudent')} />
                {form.isStudent === 'Yes' && <Field label="Expected graduation year" options={YEARS} {...p('gradYear')} />}
              </div>
              {auto.has('education') && <p className="notice edu-note">We filled in these qualifications from your resume. Check every line.</p>}
              <EducationList rows={form.education} errors={errors} needsBranch={NEEDS_DEGREE.includes(form.highestQualification)} onChange={(rows, key) => {
                setForm((f) => ({ ...f, education: rows }))
                edited('education')
                setMessage('')
                if (key) clear(key)
              }} />
            </>}
          </>}

          {step === 3 && <div className="grid">
            <Field label="Short introduction" wide area maxLength={1000} hint={`At least 30 characters. ${form.introduction.length} of 1000 used.`} {...p('introduction')} />
            <Field label="Skills" wide placeholder="Such as AutoCAD, machine maintenance, Python" maxLength={500} {...p('skills')} />
            <Field label="Statement of purpose" wide placeholder="Such as: Learn on site and become a planner" maxLength={MAX_PURPOSE} hint={`Why do you want to join us? ${form.purpose.length} of ${MAX_PURPOSE} characters used.`} {...p('purpose')} />
          </div>}

          {step === 4 && <div className="grid">
            {job ? <p className="notice wide">Department: <strong>{job.department}</strong></p> : <>
              <Field label="Preferred department" wide options={DEPARTMENTS} {...p('department')} />
              {form.department === 'Other Departments' && <Field label="Which department?" wide maxLength={80} {...p('otherDepartment')} />}
            </>}
            <YesNo label="Can you work on site at the plant or quarry?" {...p('siteWork')} />
            <Field label="When can you join?" wide options={JOIN_BY} {...p('joinBy')} />
          </div>}

          {step === 5 && <>
            <ul className="terms">
              <li>The details and resume I have given are true and correct.</li>
              <li>False or missing information may lead to my application being rejected.</li>
              <li>Kannan Infra Projects may store my details and resume, and contact me about jobs.</li>
              <li>Registering does not guarantee an interview or a job.</li>
            </ul>
            <div className="field">
              <label className={`tick${form.consent ? ' on' : ''}`}>I have read and agree to the points above.
                <input id="consent" type="checkbox" checked={form.consent} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? 'consent-error' : undefined} onChange={(e) => set('consent', e.target.checked)} />
              </label>
              {errors.consent && <p className="error" id="consent-error">{errors.consent}</p>}
            </div>
          </>}

          {step === LAST && <>
            {review.map(([i, rows]) => (
              <section className="review" key={i}>
                <div><h3>{STEPS[i][0]}</h3><button type="button" className="text-link" disabled={sending} aria-label={`Edit ${STEPS[i][0]}`} onClick={() => go(i)}>Edit</button></div>
                <dl>{rows.filter(([, v]) => v).map(([k, v], n) => <div key={n}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </section>
            ))}
            {TURNSTILE_SITE_KEY && <Turnstile onToken={onToken} resetKey={attempt} />}
          </>}

          <div className="trap" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label></div>
          <p className="message" role="alert">{message}</p>
          <div className="form-actions">
            {step > 0 && <button type="button" className="button plain" disabled={sending} onClick={() => go(step - 1)}>Back</button>}
            <button className="button" disabled={sending || reading === 'busy'}>{step < LAST ? 'Continue' : sending ? 'Submitting, please wait' : 'Submit application'}</button>
          </div>
          <p className="hint saved">Your answers stay in this tab until you submit or close it.</p>
        </form>
      </div>
    </div>
  )
}
