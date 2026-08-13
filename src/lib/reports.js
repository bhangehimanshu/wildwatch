import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { assertFirebaseConfigured, db } from './firebase'

export async function createReport(report) {
  assertFirebaseConfigured()
  return addDoc(collection(db, 'reports'), { ...report, createdAt: serverTimestamp() })
}

export async function updateReportStatus(id, status) {
  assertFirebaseConfigured()
  return updateDoc(doc(db, 'reports', id), { status })
}

export async function removeReport(id) {
  assertFirebaseConfigured()
  return deleteDoc(doc(db, 'reports', id))
}
