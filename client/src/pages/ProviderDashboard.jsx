
import { useEffect, useState } from 'react'
import './ProviderDashboard.css'

const API = 'http://localhost:5000/api'

const initialForm = {
  ownerName: '',
  businessName: '',
  phone: '',
  address: '',
  city: '',
  is24x7: false,
  ageGroups: [],
  careTimings: [],
  emergencyCare: false
}

export default function ProviderDashboard() {
  const [form, setForm] = useState(initialForm)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const token = localStorage.getItem('littleStepsToken')

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  const loadProfile = async () => {
    try {
      const response = await fetch(`${API}/providers/profile`, {
        headers
      })
      const data = await response.json()

      if (response.ok) {
        const provider = data.provider || data
        setProfile(provider)
        setForm({
          ...initialForm,
          ...provider,
          ageGroups: provider.ageGroups || [],
          careTimings: provider.careTimings || []
        })
      } else if (response.status !== 404) {
        setError(data.message || 'Unable to load provider profile.')
      }
    } catch {
      setError('Cannot connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadProfile()
    else {
      setError('Please log in using your provider account.')
      setLoading(false)
    }
  }, [])

  const updateField = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const toggleArray = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }))
  }

  const submitProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const endpoint = profile
        ? `${API}/providers/profile`
        : `${API}/providers/register`

      const response = await fetch(endpoint, {
        method: profile ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not save daycare details.')
      }

      setProfile(data.provider || data)
      setMessage(
        profile
          ? 'Daycare profile updated successfully!'
          : 'Daycare registered successfully! Waiting for admin approval.'
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="provider-dashboard">Loading...</div>

  return (
    <div className="provider-dashboard">
      <header className="provider-header">
        <div>
          <h1>Little Steps</h1>
          <p>Provider Dashboard</p>
        </div>
        <span className="provider-status">
          {profile
            ? profile.isApproved ? 'Verified' : 'Pending Approval'
            : 'New Provider'}
        </span>
      </header>

      <main className="provider-content">
        <h2>{profile ? 'Manage Your Daycare' : 'Register Your Daycare'}</h2>
        <p className="provider-subtitle">
          Add your childcare centre details so parents can discover your services.
        </p>

        {message && <div className="provider-success">{message}</div>}
        {error && <div className="provider-error">{error}</div>}

        <form onSubmit={submitProfile} className="provider-form">
          <h3>Basic Information</h3>

          <label>Owner Name</label>
          <input name="ownerName" value={form.ownerName}
            onChange={updateField} required />

          <label>Daycare / Business Name</label>
          <input name="businessName" value={form.businessName}
            onChange={updateField} required />

          <label>Phone Number</label>
          <input name="phone" value={form.phone}
            onChange={updateField} required />

          <label>Address</label>
          <textarea name="address" value={form.address}
            onChange={updateField} required />

          <label>City</label>
          <input name="city" value={form.city}
            onChange={updateField} required />

          <h3>Childcare Services</h3>

          <label className="provider-check">
            <input type="checkbox" name="is24x7"
              checked={form.is24x7} onChange={updateField} />
            Available 24×7
          </label>

          <label>Age Groups</label>
          <div className="provider-options">
            {[
              ['infant', 'Infants'],
              ['toddler', 'Toddlers'],
              ['preschool', 'Preschool']
            ].map(([value, label]) => (
              <label className="provider-check" key={value}>
                <input type="checkbox"
                  checked={form.ageGroups.includes(value)}
                  onChange={() => toggleArray('ageGroups', value)} />
                {label}
              </label>
            ))}
          </div>

          <label>Care Timings</label>
          <div className="provider-options">
            {[
              ['day', 'Day Care'],
              ['night', 'Night Care'],
              ['emergency', 'Emergency Care']
            ].map(([value, label]) => (
              <label className="provider-check" key={value}>
                <input type="checkbox"
                  checked={form.careTimings.includes(value)}
                  onChange={() => toggleArray('careTimings', value)} />
                {label}
              </label>
            ))}
          </div>

          <label className="provider-check">
            <input type="checkbox" name="emergencyCare"
              checked={form.emergencyCare} onChange={updateField} />
            Emergency childcare available
          </label>

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : profile ? 'Update Daycare' : 'Register Daycare'}
          </button>
        </form>
      </main>
    </div>
  )
}
