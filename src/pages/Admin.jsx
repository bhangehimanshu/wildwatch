import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { useEffect, useState } from 'react'
import AdminTable from '../components/AdminTable'
import SiteHeader from '../components/SiteHeader'
import { auth, firebaseEnabled } from '../lib/firebase'
import { removeReport, updateReportStatus } from '../lib/reports'
import useReports from '../hooks/useReports'

const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',').map((email) => email.trim().toLowerCase()).filter(Boolean)

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

export default function Admin() {
  const { reports, loading, error } = useReports()
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(firebaseEnabled)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    if (!firebaseEnabled) return undefined
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setAuthLoading(false)
    })
  }, [])

  const authorised = Boolean(user?.email && adminEmails.includes(user.email.toLowerCase()))

  async function logIn(event) {
    event.preventDefault()
    setMessage('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (loginError) {
      setMessage(loginError.message.replace('Firebase: ', ''))
    }
  }

  async function changeStatus(id, status) {
    setBusyId(id); setMessage('')
    try { await updateReportStatus(id, status) } catch (updateError) { setMessage(updateError.message) } finally { setBusyId('') }
  }

  async function deleteReport(report) {
    if (!window.confirm('Delete this report? This cannot be undone.')) return
    setBusyId(report.id); setMessage('')
    try { await removeReport(report.id) } catch (deleteError) { setMessage(deleteError.message) } finally { setBusyId('') }
  }

  function exportCsv() {
    const rows = [
      ['Type', 'Description', 'Reporter', 'Status', 'Latitude', 'Longitude', 'Created at', 'Image URL'],
      ...reports.map((report) => [report.type, report.description, report.reporterName, report.status, report.location?.lat, report.location?.lng, report.createdAt?.toDate?.().toISOString?.() || '', report.imageUrl]),
    ]
    const blob = new Blob([rows.map((row) => row.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url; anchor.download = `wildwatch-reports-${new Date().toISOString().slice(0, 10)}.csv`; anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app-shell admin-page">
      <SiteHeader />
      <main className="admin-main">
        <span className="eyebrow">Forest department</span>
        <h1>Report desk</h1>
        <p className="admin-intro">Review incoming field reports, update their outcome, and remove duplicates or spam.</p>

        {!firebaseEnabled && <div className="setup-notice">Firebase is not configured. Add your values in <code>.env</code> before department sign-in can work.</div>}
        {firebaseEnabled && authLoading && <p>Checking department access…</p>}
        {firebaseEnabled && !authLoading && !user && (
          <form className="login-card" onSubmit={logIn}>
            <h2>Department sign in</h2>
            <p>Use the email/password account enabled in Firebase Authentication.</p>
            <label>Email<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            {message && <p className="form-message error-message">{message}</p>}
            <button className="primary-button" type="submit">Sign in</button>
          </form>
        )}
        {firebaseEnabled && !authLoading && user && !authorised && (
          <div className="setup-notice"><p><strong>{user.email}</strong> is signed in but is not in <code>VITE_ADMIN_EMAILS</code>.</p><button className="secondary-button" onClick={() => signOut(auth)}>Sign out</button></div>
        )}
        {authorised && (
          <section className="admin-workspace">
            <div className="admin-actions">
              <p><strong>{reports.length}</strong> total reports {loading && ' · loading…'}</p>
              <div><button className="secondary-button" onClick={exportCsv}>Export CSV</button><button className="text-button" onClick={() => signOut(auth)}>Sign out</button></div>
            </div>
            {message && <p className="form-message error-message">{message}</p>}
            {error && <p className="form-message error-message">{error}</p>}
            <AdminTable reports={reports} onStatusChange={changeStatus} onDelete={deleteReport} busyId={busyId} />
          </section>
        )}
      </main>
    </div>
  )
}
