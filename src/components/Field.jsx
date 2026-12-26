export default function Field({ id, label, error, hint, optional, options, area, value, onChange, wide, ...rest }) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  const props = {
    id, name: id, value,
    onChange: (e) => onChange(e.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    'aria-required': !optional,
    ...rest,
  }
  return (
    <div className={`field${wide ? ' wide' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span className="optional"> (optional)</span>}</label>
      {options ? (
        <select {...props}>
          <option value="">Choose</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : area ? <textarea rows={4} {...props} /> : <input type="text" {...props} />}
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}
