import { useMemo, useState } from 'react'
import { REPORT_TYPES, STATUSES, formatDate } from '../lib/constants'

const sortValue = (report, key) => key === 'date'
  ? (report.createdAt?.toMillis?.() || 0)
  : (REPORT_TYPES[report.type]?.label || '')

export default function AdminTable({ reports, onStatusChange, onDelete, busyId }) {
  const [sort, setSort] = useState({ key: 'date', direction: 'desc' })
  const sortedReports = useMemo(() => [...reports].sort((first, second) => {
    const a = sortValue(first, sort.key)
    const b = sortValue(second, sort.key)
    return (a > b ? 1 : a < b ? -1 : 0) * (sort.direction === 'asc' ? 1 : -1)
  }), [reports, sort])

  function changeSort(key) {
    setSort((oldSort) => ({ key, direction: oldSort.key === key && oldSort.direction === 'desc' ? 'asc' : 'desc' }))
  }

  if (!reports.length) return <div className="empty-state">No reports have been submitted yet.</div>
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col">Photo</th>
            <th scope="col"><button onClick={() => changeSort('type')}>Type ↕</button></th>
            <th scope="col">Reporter & description</th>
            <th scope="col"><button onClick={() => changeSort('date')}>Date ↕</button></th>
            <th scope="col">Status</th>
            <th scope="col"><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {sortedReports.map((report) => (
            <tr key={report.id}>
              <td><a href={report.imageUrl} target="_blank" rel="noreferrer"><img className="admin-thumbnail" src={report.imageUrl} alt="Submitted report" /></a></td>
              <td><strong>{REPORT_TYPES[report.type]?.label || 'Other'}</strong></td>
              <td><strong>{report.reporterName || 'Anonymous'}</strong>{report.description && <span className="table-description">{report.description}</span>}</td>
              <td>{formatDate(report.createdAt)}</td>
              <td>
                <select aria-label={`Status for ${report.id}`} value={report.status || 'pending'} disabled={busyId === report.id} onChange={(event) => onStatusChange(report.id, event.target.value)}>
                  {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </td>
              <td><button className="danger-button" disabled={busyId === report.id} onClick={() => onDelete(report)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
