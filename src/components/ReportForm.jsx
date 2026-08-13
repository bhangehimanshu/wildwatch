import { MapContainer, TileLayer } from 'react-leaflet'
import { useMemo, useState } from 'react'
import { createReport } from '../lib/reports'
import { uploadImage } from '../lib/cloudinary'
import { DEFAULT_LOCATION, REPORT_TYPES } from '../lib/constants'
import LocationPicker from './LocationPicker'

const MAX_FILE_SIZE = 5 * 1024 * 1024

export default function ReportForm({ onSubmitted }) {
  const [type, setType] = useState('injured_animal')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState(null)
  const [position, setPosition] = useState(null)
  const [reporterName, setReporterName] = useState('')
  const [anonymous, setAnonymous] = useState(true)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadedImage, setUploadedImage] = useState(null)

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])

  function chooseFile(event) {
    const selected = event.target.files?.[0]
    setError('')
    setSuccess('')
    setUploadedImage(null)
    if (!selected) return
    if (!selected.type.startsWith('image/')) { setFile(null); return setError('Please choose an image file.') }
    if (selected.size > MAX_FILE_SIZE) { setFile(null); return setError('Please choose an image smaller than 5 MB.') }
    setFile(selected)
  }

  function setLocation(latlng) {
    setPosition({ lat: latlng.lat, lng: latlng.lng })
    setError('')
  }

  function captureLocation() {
    setError('')
    if (!navigator.geolocation) {
      setError('Location is unavailable on this browser. Place the pin on the map below.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude })
        setLocating(false)
      },
      () => {
        setLocating(false)
        setError('We could not get your location. Place or drag the pin on the map below.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!file) return setError('Add a photo before submitting the report.')
    if (!position) return setError('Use your GPS or place the location pin before submitting.')
    if (!anonymous && !reporterName.trim()) return setError('Enter your name or choose Anonymous.')

    setSubmitting(true)
    try {
      // Keep the successful upload in component state so a Firestore failure can be retried safely.
      const image = uploadedImage || await uploadImage(file)
      setUploadedImage(image)
      await createReport({
        type,
        description: description.trim(),
        imageUrl: image.url,
        imagePublicId: image.publicId,
        location: position,
        reporterName: anonymous ? 'Anonymous' : reporterName.trim(),
        status: 'pending',
      })
      onSubmitted?.(position)
      setType('injured_animal')
      setDescription('')
      setFile(null)
      setReporterName('')
      setAnonymous(true)
      setUploadedImage(null)
      setSuccess('Report sent. Thank you for looking out for wildlife and forests.')
    } catch (submitError) {
      setError(submitError.message || 'Your report was not sent. Your details are still here—please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const mapPosition = position || DEFAULT_LOCATION
  return (
    <form className="report-form panel" onSubmit={submit} noValidate>
      <div className="panel-heading">
        <span className="eyebrow">Community report</span>
        <h2>Report an issue</h2>
        <p>Share what you see. A local reviewer will assess the report.</p>
      </div>

      <label>
        What happened?
        <select value={type} onChange={(event) => setType(event.target.value)}>
          {Object.entries(REPORT_TYPES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
        </select>
      </label>

      <label>
        Photo <span className="required">Required</span>
        <span className="file-input">
          <input type="file" accept="image/*" capture="environment" onChange={chooseFile} />
          <span>{file ? 'Change photo' : 'Take or choose a photo'}</span>
        </span>
      </label>
      {previewUrl && <img className="photo-preview" src={previewUrl} alt="Selected report preview" />}

      <label>
        Description <span className="optional">Optional</span>
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength="500" rows="3" placeholder="What did you observe? Please include useful details." />
        <span className="character-count">{description.length}/500</span>
      </label>

      <div className="location-section">
        <div className="location-copy">
          <div>
            <span className="field-label">Where are you?</span>
            <p>{position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}` : 'Use GPS, or tap the map to place a pin.'}</p>
          </div>
          <button type="button" className="secondary-button" onClick={captureLocation} disabled={locating}>
            {locating ? 'Finding you…' : 'Use my GPS'}
          </button>
        </div>
        <div className="picker-map" aria-label="Location picker map">
          <MapContainer center={mapPosition} zoom={position ? 15 : DEFAULT_LOCATION.zoom} scrollWheelZoom={false}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <LocationPicker position={mapPosition} onChange={setLocation} />
          </MapContainer>
        </div>
        <p className="hint">Tap the map or drag the target to correct the exact location.</p>
      </div>

      <div className="anonymous-row">
        <label className="toggle-label">
          <input type="checkbox" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} />
          <span>Report anonymously</span>
        </label>
        {!anonymous && <input aria-label="Reporter name" value={reporterName} onChange={(event) => setReporterName(event.target.value)} maxLength="80" placeholder="Your name" />}
      </div>

      {error && <p className="form-message error-message" role="alert">{error}</p>}
      {success && <p className="form-message success-message" role="status">{success}</p>}
      <button className="primary-button submit-button" disabled={submitting} type="submit">
        {submitting ? 'Sending report…' : 'Submit report'}
      </button>
    </form>
  )
}
