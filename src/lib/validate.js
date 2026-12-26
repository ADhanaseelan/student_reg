import { GENDERS, RELOCATE, QUALIFICATIONS, NEEDS_DEGREE, DEPARTMENTS, MIN_AGE, MAX_FILE_BYTES } from '../config.js'

const NAME = /^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u
const REQUIRED = 'This field is required.'

export const cleanMobile = (v) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, '')

function age(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  const t = new Date()
  const n = t.getFullYear() - y - (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d) ? 1 : 0)
  return n < 0 ? null : n
}

export function checkFile(file) {
  if (!file) return 'Upload your resume.'
  if (!/\.(pdf|docx?)$/i.test(file.name)) return 'Upload a PDF, DOC or DOCX file.'
  if (file.size > MAX_FILE_BYTES) return 'The file must be 5 MB or smaller.'
  if (file.size < 1024) return 'The file looks empty. Choose another file.'
  return ''
}

export function validate(f, file) {
  const e = {}
  const need = (...names) => names.forEach((n) => { if (!String(f[n]).trim()) e[n] = REQUIRED })

  need('firstName', 'fatherName', 'dob', 'mobile', 'email', 'address', 'introduction', 'skills')
  for (const n of ['firstName', 'fatherName']) if (!e[n] && !NAME.test(f[n].trim())) e[n] = 'Use letters only.'
  if (!e.address && f.address.trim().length < 15) e.address = 'Enter the full address with town and PIN code.'
  if (!e.introduction && f.introduction.trim().length < 30) e.introduction = 'Write at least 30 characters.'
  if (!e.dob) {
    const a = age(f.dob)
    if (a === null || a > 100) e.dob = 'Enter a valid date of birth.'
    else if (a < MIN_AGE) e.dob = `You must be at least ${MIN_AGE} years old.`
  }
  if (!GENDERS.includes(f.gender)) e.gender = 'Choose an option.'
  if (!e.mobile && (!/^[6-9]\d{9}$/.test(cleanMobile(f.mobile)) || /^(\d)\1{9}$/.test(cleanMobile(f.mobile)))) e.mobile = 'Enter a 10-digit Indian mobile number.'
  if (!e.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Enter a valid email address.'

  if (!QUALIFICATIONS.includes(f.highestQualification)) e.highestQualification = 'Choose an option.'
  if (NEEDS_DEGREE.includes(f.highestQualification)) need('degree', 'specialization')
  if (!DEPARTMENTS.includes(f.department)) e.department = 'Choose a department.'
  if (f.department === 'Other Departments') need('otherDepartment')

  if (!RELOCATE.includes(f.relocate)) e.relocate = 'Choose Yes or No.'

  const birthYear = e.dob ? 0 : +f.dob.slice(0, 4)
  const seen = new Set()
  const maxYear = new Date().getFullYear() + 6
  f.education.forEach((r, i) => {
    const k = (n) => `education.${i}.${n}`
    for (const n of ['institution', 'qualification', 'fromYear', 'toYear', 'score']) if (!r[n].trim()) e[k(n)] = REQUIRED
    for (const y of ['fromYear', 'toYear']) {
      if (!e[k(y)] && !(/^\d{4}$/.test(r[y]) && +r[y] >= 1950 && +r[y] <= maxYear)) e[k(y)] = 'Enter a valid year.'
    }
    if (!e[k('fromYear')] && !e[k('toYear')] && +r.toYear < +r.fromYear) e[k('toYear')] = 'Must be the same as or after From year.'
    if (!e[k('fromYear')] && birthYear && +r.fromYear < birthYear + 3) e[k('fromYear')] = 'This does not match your date of birth.'
    const same = [r.institution, r.qualification, r.fromYear].map((v) => v.trim()).join('|').toLowerCase()
    if (r.institution.trim() && seen.has(same)) e[k('institution')] = 'You have already added this record.'
    seen.add(same)
    const max = r.scoreType === 'CGPA' ? 10 : 100
    if (!e[k('score')] && !(/^\d{1,3}(\.\d{1,2})?$/.test(r.score.trim()) && +r.score > 0 && +r.score <= max)) e[k('score')] = `Enter a number up to ${max}.`
  })

  if (f.hasExperience) {
    need('experienceYears', 'experienceDetails')
    if (!e.experienceYears && !(/^\d{1,2}(\.\d)?$/.test(f.experienceYears.trim()) && +f.experienceYears <= 60)) e.experienceYears = 'Enter years as a number, such as 2 or 2.5.'
    if (!e.experienceYears && birthYear && +f.experienceYears > age(f.dob) - 14) e.experienceYears = 'This does not match your date of birth.'
  }
  const fileError = checkFile(file)
  if (fileError) e.resume = fileError
  if (!f.consent) e.consent = 'Your consent is needed to register.'
  return e
}
