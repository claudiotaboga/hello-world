export default function RevisionFields({ statuses, values, onChange }) {
  function set(field) {
    return (e) => onChange({ ...values, [field]: e.target.value })
  }

  return (
    <>
      <label>
        Status
        <select value={values.status} onChange={set('status')} required>
          <option value="" disabled>
            Select status
          </option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Date
        <input type="date" value={values.date} onChange={set('date')} required />
      </label>
      <label>
        Validity
        <input type="date" value={values.validity} onChange={set('validity')} required />
      </label>
      <label>
        Weight (t)
        <input
          type="number"
          step="any"
          min="0"
          value={values.weight}
          onChange={set('weight')}
          required
        />
      </label>
    </>
  )
}
