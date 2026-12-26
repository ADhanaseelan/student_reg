// These lists must match the ones at the top of apps-script/Code.gs (npm test checks this).
export const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say']
export const QUALIFICATIONS = ['10th / SSLC', '12th / HSC', 'ITI', 'Diploma', "Bachelor's degree", "Master's degree", 'Doctorate', 'Other']
export const NEEDS_DEGREE = ['ITI', 'Diploma', "Bachelor's degree", "Master's degree", 'Doctorate']
export const RELOCATE = ['Yes', 'No']
export const DEPARTMENTS = ['Civil Engineering', 'Mechanical Engineering', 'ECE', 'EEE', 'Computer Science', 'Information Technology', 'Biomedical Engineering', 'Other Departments']
export const MIN_AGE = 18
export const MAX_EDUCATION = 10
export const MAX_FILE_BYTES = 5 * 1024 * 1024

export const API_URL = import.meta.env?.VITE_API_URL || ''
export const TURNSTILE_SITE_KEY = import.meta.env?.VITE_TURNSTILE_SITE_KEY || ''
export const DEMO = import.meta.env?.VITE_DEMO === 'true'
