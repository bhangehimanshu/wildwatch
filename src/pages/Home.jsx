import { useMemo, useState } from 'react'
import FilterBar, { EMPTY_FILTERS } from '../components/FilterBar'
import MapView from '../components/MapView'
import ReportForm from '../components/ReportForm'
import SiteHeader from '../components/SiteHeader'
import useReports from '../hooks/useReports'

function reportDate(report) {
  const timestamp = report.createdAt?.toDate?.() || (report.createdAt ? new Date(report.createdAt) : null)
  return timestamp && !Number.isNaN(timestamp.getTime()) ? timestamp : null
}

export default function Home() {
  const { reports, loading, error } = useReports()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [focusLocation, setFocusLocation] = useState(null)
  const filteredReports = useMemo(() => reports.filter((report) => {
    if (filters.type !== 'all' && report.type !== filters.type) return false
    if (filters.status !== 'all' && report.status !== filters.status) return false
    const date = reportDate(report)
    if (filters.from && (!date || date < new Date(`${filters.from}T00:00:00`))) return false
    if (filters.to && (!date || date > new Date(`${filters.to}T23:59:59.999`))) return false
    return true
  }), [reports, filters])

  return (
    <div className="app-shell">
      <SiteHeader />
      <main>
        <section className="hero">
          <div>
            <span className="eyebrow light-eyebrow">Together for the wild</span>
            <h1>Small reports can protect a whole landscape.</h1>
            <p>Report injured animals, suspicious forest activity, and wildlife sightings. See what your community is documenting in real time.</p>
          </div>
          <a className="hero-cta" href="#report-form">Make a report <span aria-hidden="true">↓</span></a>
        </section>

        <section className="map-section" aria-labelledby="map-title">
          <div className="section-heading">
            <div><span className="eyebrow">Live community map</span><h2 id="map-title">Reports in your area</h2></div>
            {loading && <span className="loading-label">Loading reports…</span>}
          </div>
          <FilterBar filters={filters} onChange={setFilters} count={filteredReports.length} />
          {error && <p className="setup-notice">{error} See the README to connect this app to your project.</p>}
          <MapView reports={filteredReports} focusLocation={focusLocation} />
        </section>

        <section className="report-section" id="report-form">
          <div className="report-aside">
            <span className="eyebrow">Make a difference</span>
            <h2>Seen something that needs attention?</h2>
            <p>Send a photo and location. Your report becomes visible to the community and to forest department reviewers.</p>
            <div className="safety-note"><span aria-hidden="true">✦</span><p><strong>Stay safe.</strong> Do not approach injured or dangerous animals. In an emergency, contact local wildlife rescue services first.</p></div>
          </div>
          <ReportForm onSubmitted={setFocusLocation} />
        </section>
      </main>
      <footer>Wildwatch is a citizen reporting tool. Please avoid sharing sensitive locations of threatened species.</footer>
    </div>
  )
}
