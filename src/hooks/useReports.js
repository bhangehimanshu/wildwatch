import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db, firebaseEnabled } from '../lib/firebase'

export default function useReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(firebaseEnabled)
  const [error, setError] = useState(firebaseEnabled ? '' : 'Connect Firebase to load community reports.')

  useEffect(() => {
    if (!firebaseEnabled) return undefined
    const reportQuery = query(collection(db, 'reports'), orderBy('createdAt', 'desc'))
    return onSnapshot(
      reportQuery,
      (snapshot) => {
        setReports(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
        setLoading(false)
        setError('')
      },
      (snapshotError) => {
        setLoading(false)
        setError(snapshotError.message || 'Reports could not be loaded.')
      },
    )
  }, [])

  return { reports, loading, error }
}
