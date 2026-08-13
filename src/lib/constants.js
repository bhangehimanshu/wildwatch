export const REPORT_TYPES = {
  injured_animal: { label: 'Injured animal', color: '#dc3b3b', emoji: '✚' },
  illegal_logging: { label: 'Illegal logging', color: '#d77918', emoji: '!' },
  sighting: { label: 'Wildlife sighting', color: '#24845d', emoji: '●' },
  other: { label: 'Other', color: '#697277', emoji: '•' },
}

export const STATUSES = {
  pending: 'Pending review',
  reviewed: 'Reviewed',
  resolved: 'Resolved',
}

export const DEFAULT_LOCATION = {
  lat: Number(import.meta.env.VITE_DEFAULT_LAT || 20.5937),
  lng: Number(import.meta.env.VITE_DEFAULT_LNG || 78.9629),
  zoom: Number(import.meta.env.VITE_DEFAULT_ZOOM || 5),
}

export function formatDate(timestamp) {
  const date = timestamp?.toDate?.() || (timestamp ? new Date(timestamp) : null)
  if (!date || Number.isNaN(date.getTime())) return 'Just now'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
