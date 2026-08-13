import { REPORT_TYPES, STATUSES } from '../lib/constants'

export const EMPTY_FILTERS = { type: 'all', status: 'all', from: '', to: '' }

export default function FilterBar({ filters, onChange, count }) {
  function change(name, value) {
    onChange({ ...filters, [name]: value })
  }

  return (
    <div className="filter-bar" aria-label="Report filters">
      <div className="filter-title"><span>Explore reports</span><strong>{count}</strong></div>
      <label>
        <span>Type</span>
        <select value={filters.type} onChange={(event) => change('type', event.target.value)}>
          <option value="all">All types</option>
          {Object.entries(REPORT_TYPES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
        </select>
      </label>
      <label>
        <span>Status</span>
        <select value={filters.status} onChange={(event) => change('status', event.target.value)}>
          <option value="all">All statuses</option>
          {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>
        <span>From</span>
        <input type="date" value={filters.from} onChange={(event) => change('from', event.target.value)} />
      </label>
      <label>
        <span>To</span>
        <input type="date" value={filters.to} onChange={(event) => change('to', event.target.value)} />
      </label>
      {(filters.type !== 'all' || filters.status !== 'all' || filters.from || filters.to) && (
        <button type="button" className="text-button" onClick={() => onChange(EMPTY_FILTERS)}>Clear</button>
      )}
    </div>
  )
}
