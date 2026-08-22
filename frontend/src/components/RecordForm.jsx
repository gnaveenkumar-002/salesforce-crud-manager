import { useEffect, useState } from 'react';

function emptyValues(fields) {
  return Object.fromEntries(fields.map((field) => [field.name, '']));
}

export default function RecordForm({ fields, initialRecord, submitLabel, submitting, onSubmit, onCancel }) {
  const [values, setValues] = useState(emptyValues(fields));
  const [error, setError] = useState('');

  useEffect(() => {
    const next = emptyValues(fields);
    for (const field of fields) next[field.name] = initialRecord?.[field.name] ?? '';
    setValues(next);
    setError('');
  }, [fields, initialRecord]);

  function update(name, value) { setValues((current) => ({ ...current, [name]: value })); }

  function handleSubmit(e) {
    e.preventDefault();
    const missing = fields.find((field) => field.required && !String(values[field.name] ?? '').trim());
    if (missing) return setError(`${missing.label} is required.`);
    const cleaned = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== ''));
    onSubmit(cleaned);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        {fields.map((field) => (
          <div className={`form-field ${field.type === 'textarea' ? 'full' : ''}`} key={field.name}>
            <label htmlFor={`field-${field.name}`}>{field.label}{field.required && <span className="required"> *</span>}</label>
            {field.type === 'textarea' ? (
              <textarea id={`field-${field.name}`} rows="4" value={values[field.name]} onChange={(e) => update(field.name, e.target.value)} />
            ) : (
              <input id={`field-${field.name}`} type={field.type} value={values[field.name]} onChange={(e) => update(field.name, e.target.value)} />
            )}
          </div>
        ))}
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="modal-footer"><button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="button button-primary" disabled={submitting}>{submitting ? 'Saving…' : submitLabel}</button></div>
    </form>
  );
}
