import { divIcon } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { DEFAULT_LOCATION, REPORT_TYPES } from '../lib/constants'
import ReportPopup from './ReportPopup'

function mapIcon(type) {
  const item = REPORT_TYPES[type] || REPORT_TYPES.other
  return divIcon({
    className: 'report-marker-wrapper',
    html: `<span class="report-marker" style="--marker-color:${item.color}"><b>${item.emoji}</b></span>`,
    iconSize: [35, 42],
    iconAnchor: [17, 42],
    popupAnchor: [0, -40],
  })
}

function FocusLocation({ location }) {
  const map = useMap()
  useEffect(() => {
    if (location) map.flyTo([location.lat, location.lng], 15, { duration: 0.65 })
  }, [location, map])
  return null
}

function ReportPin({ report }) {
  const icon = useMemo(() => mapIcon(report.type), [report.type])
  if (!Number.isFinite(report.location?.lat) || !Number.isFinite(report.location?.lng)) return null
  return (
    <Marker position={[report.location.lat, report.location.lng]} icon={icon}>
      <Popup maxWidth={300}><ReportPopup report={report} /></Popup>
    </Marker>
  )
}

export default function MapView({ reports, focusLocation }) {
  return (
    <div className="map-shell" aria-label="Community wildlife reporting map">
      <MapContainer center={[DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng]} zoom={DEFAULT_LOCATION.zoom} scrollWheelZoom>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FocusLocation location={focusLocation} />
        {reports.map((report) => <ReportPin key={report.id} report={report} />)}
      </MapContainer>
      <div className="map-key" aria-label="Pin color key">
        {Object.entries(REPORT_TYPES).map(([value, item]) => <span key={value}><i style={{ backgroundColor: item.color }} />{item.label}</span>)}
      </div>
    </div>
  )
}
