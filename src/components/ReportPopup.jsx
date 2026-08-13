import { REPORT_TYPES, STATUSES, formatDate } from '../lib/constants'

export default function ReportPopup({ report }) {
  const type = REPORT_TYPES[report.type] || REPORT_TYPES.other
  return (
    <article className="report-popup">
      <img src={report.imageUrl} alt={`${type.label} report`} loading="lazy" />
      <div className="popup-content">
        <div className="popup-heading">
          <strong>{type.label}</strong>
          <span className={`status status-${report.status}`}>{STATUSES[report.status] || 'Pending review'}</span>
        </div>
        {report.description && <p>{report.description}</p>}
        <dl>
          <div><dt>Reported by</dt><dd>{report.reporterName || 'Anonymous'}</dd></div>
          <div><dt>When</dt><dd>{formatDate(report.createdAt)}</dd></div>
        </dl>
      </div>
    </article>
  )
}
