export default function Field({ id, label, error, hint, optional, options, area, value, onChange, wide, auto, ...rest }) {
  const props = {
    id, name: id, value,
    onChange: (e) => onChange(e.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined,
    'aria-required': !optional,
    ...rest,
  }
  return (
    <div className={`field${wide ? ' wide' : ''}`}>
      <label htmlFor={id}>{label}{!optional && <span className="star" aria-hidden="true"> *</span>}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {options ? (
        <select {...props}>
          <option value="">Select an option</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : area ? <textarea rows={4} {...props} /> : <input type="text" {...props} />}
      {auto && !error && <p className="from-resume">From your resume. Please check.</p>}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export function YesNo({ id, label, hint, error, value, onChange, auto }) {
  return (
    <fieldset className="field wide yes-no" aria-describedby={[error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined}>
      <legend>{label}<span className="star" aria-hidden="true"> *</span></legend>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      <div>
        {['Yes', 'No'].map((v) => (
          <label key={v}>{v}<input type="radio" id={`${id}-${v}`} name={id} checked={value === v} aria-invalid={error ? true : undefined} onChange={() => onChange(v)} /></label>
        ))}
      </div>
      {auto && !error && <p className="from-resume">From your resume. Please check.</p>}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </fieldset>
  )
}
