import { divIcon } from 'leaflet'
import { useEffect } from 'react'
import { Marker, useMapEvents } from 'react-leaflet'

const pickerIcon = divIcon({
  className: 'location-picker-marker',
  html: '<span aria-hidden="true">⌖</span>',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
})

export default function LocationPicker({ position, onChange }) {
  const map = useMapEvents({
    click(event) {
      onChange(event.latlng)
    },
  })

  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], 15, { animate: true, duration: 0.45 })
  }, [map, position])

  if (!position) return null
  return (
    <Marker
      draggable
      eventHandlers={{ dragend: (event) => onChange(event.target.getLatLng()) }}
      icon={pickerIcon}
      position={position}
    />
  )
}
