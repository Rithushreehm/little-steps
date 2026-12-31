import { useState } from 'react'
import './App.css'

const API = 'http://localhost:5000/api'

const philosophy = [
  {
    title: 'Care Beyond Comfort',
    description: 'Focus on emotional bonding, comfort and security.',
    image: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=700',
  },
  {
    title: 'Growth and Play',
    description: 'Activities designed to engage and stimulate development.',
    image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=700',
  },
  {
    title: 'Family Integration',
    description: 'Childcare routines that fit your family lifestyle.',
    image: 'https://images.unsplash.com/photo-1492725764893-90b379c2b6e7?w=700',
  },
]

const services = [
  ['👶', 'Newborn Care', 'Specialized care for infants with attentive support.'],
  ['🧸', 'Toddler Care', 'A safe environment for learning and exploration.'],
  ['🌙', 'Nighttime Care', 'Reliable childcare during evening and night hours.'],
  ['🕒', 'Flexible Care', 'Hourly, daily and monthly childcare options.'],
]

function App() {
  const [filters, setFilters] = useState({
    city: '',
    ageGroup: '',
    careTiming: '',
    is24x7: false,
  })

  const [centers, setCenters] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [authMode, setAuthMode] = useState('')
  const [authData, setAuthData] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [authLoading, setAuthLoading] = useState(false)
  const [authMessage, setAuthMessage] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('littleStepsToken')
  )

  const [showDashboard, setShowDashboard] = useState(false)
  const [parentProfile, setParentProfile] = useState(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
  })
  const [children, setChildren] = useState([])
  const [childForm, setChildForm] = useState({
    name: '',
    dateOfBirth: '',
    gender: '',
    specialRequirements: '',
  })
  const [editingChildId, setEditingChildId] = useState(null)
  const [dashboardMessage, setDashboardMessage] = useState('')
  const [dashboardLoading, setDashboardLoading] = useState(false)

  // Parent Booking States
  const [selectedCenter, setSelectedCenter] = useState(null)
  const [pricingPlans, setPricingPlans] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [selectedChildId, setSelectedChildId] = useState('')
  const [selectedPlanId, setSelectedPlanId] = useState('')
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [myBookings, setMyBookings] = useState([])
  const [bookingHistoryLoading, setBookingHistoryLoading] = useState(false)

  const updateFilter = (e) => {
    const { name, value, checked, type } = e.target
    setFilters((old) => ({
      ...old,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    setAuthLoading(true)
    setAuthMessage('')

    try {
      const endpoint = authMode === 'login' ? 'login' : 'register'

      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...authData,
          role: 'parent',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed')
      }

      if (data.token) {
        localStorage.setItem('littleStepsToken', data.token)
        setIsLoggedIn(true)
      }

      setAuthMessage('Success! Welcome to Little Steps.')

      setTimeout(() => {
        setAuthMode('')
        setAuthData({ name: '', email: '', password: '' })
        setAuthMessage('')
      }, 1200)

    } catch (error) {
      setAuthMessage(error.message)
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('littleStepsToken')
    setIsLoggedIn(false)
    setAuthMode('')
    setAuthMessage('')
  }

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('littleStepsToken')}`,
  })

  const loadDashboard = async () => {
    setDashboardLoading(true)
    setDashboardMessage('')

    try {
      const [profileResponse, childrenResponse] = await Promise.all([
        fetch(`${API}/users/profile`, {
          headers: getAuthHeaders(),
        }),
        fetch(`${API}/children`, {
          headers: getAuthHeaders(),
        }),
      ])

      const profileData = await profileResponse.json()
      const childrenData = await childrenResponse.json()

      if (!profileResponse.ok) {
        throw new Error(profileData.message || 'Unable to load profile')
      }

      if (!childrenResponse.ok) {
        throw new Error(childrenData.message || 'Unable to load children')
      }

      const user = profileData.user || profileData

      setParentProfile(user)

      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
      })
      setChildren(
        Array.isArray(childrenData)
          ? childrenData
          : childrenData.children || []
      )
    } catch (err) {
      setDashboardMessage(err.message)
    } finally {
      setDashboardLoading(false)
    }
  }

  const updateParentProfile = async (e) => {
    e.preventDefault()
    setDashboardMessage('')

    try {
      const response = await fetch(`${API}/users/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(profileForm),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update profile')
      }

      setDashboardMessage('Profile updated successfully!')
      setIsEditingProfile(false)

      await loadDashboard()
    } catch (err) {
      setDashboardMessage(err.message)
    }
  }

  const openDashboard = () => {
    setShowDashboard(true)
    loadDashboard()
  }

  const addChild = async (e) => {
    e.preventDefault()
    setDashboardMessage('')

    try {
      const isEditing = Boolean(editingChildId)

      const response = await fetch(
        isEditing
          ? `${API}/children/${editingChildId}`
          : `${API}/children`,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(childForm),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save child profile')
      }

      setChildForm({
        name: '',
        dateOfBirth: '',
        gender: '',
        specialRequirements: '',
      })

      setEditingChildId(null)

      setDashboardMessage(
        isEditing
          ? 'Child profile updated successfully!'
          : 'Child profile added successfully!'
      )

      await loadDashboard()
    } catch (err) {
      setDashboardMessage(err.message)
    }
  }

  const editChild = (child) => {
    setEditingChildId(child._id)

    setChildForm({
      name: child.name || '',
      dateOfBirth: child.dateOfBirth
        ? child.dateOfBirth.slice(0, 10)
        : '',
      gender: child.gender || '',
      specialRequirements: child.specialRequirements || '',
    })

    setTimeout(() => {
      document.getElementById('child-form')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }, 200)
  }

  const deleteChild = async (childId) => {
    if (!window.confirm('Are you sure you want to delete this child profile?')) {
      return
    }

    try {
      const response = await fetch(`${API}/children/${childId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete child')
      }

      setDashboardMessage('Child profile deleted successfully!')
      await loadDashboard()
    } catch (err) {
      setDashboardMessage(err.message)
    }
  }

  const searchCenters = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setCenters([])

    try {
      const params = new URLSearchParams()

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== false) {
          params.append(key, value)
        }
      })

      const response = await fetch(
        `${API}/providers/search?${params.toString()}`
      )
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Search failed')
      }

      setCenters(data.providers || data.results || [])
    } catch (err) {
      setError(err.message || 'Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  // PARENT BOOKING FUNCTIONS START

  const openBooking = async (center) => {

    // Check login first
    if (!localStorage.getItem('littleStepsToken')) {
      setAuthMode('login')
      setBookingMessage('Please log in as a parent to book childcare.')
      return
    }

    setSelectedCenter(center)
    setPricingPlans([])
    setAvailableSlots([])
    setSelectedChildId('')
    setSelectedPlanId('')
    setSelectedSlotId('')
    setBookingMessage('Loading booking options...')

    try {
      const headers = getAuthHeaders()

      // Fetch children, pricing plans and availability together
      const [childResponse, plansResponse, slotsResponse] = await Promise.all([
        fetch(`${API}/children`, { headers }),
        fetch(`${API}/pricing/provider/${center._id}`, { headers }),
        fetch(`${API}/availability/provider/${center._id}`, { headers })
      ])

      const childData = await childResponse.json()
      const plansData = await plansResponse.json()
      const slotsData = await slotsResponse.json()

      if (!childResponse.ok) {
        throw new Error(childData.message || 'Could not load children.')
      }

      if (!plansResponse.ok) {
        throw new Error(plansData.message || 'Could not load pricing plans.')
      }

      if (!slotsResponse.ok) {
        throw new Error(slotsData.message || 'Could not load availability.')
      }

      setChildren(
        Array.isArray(childData) ? childData : childData.children || []
      )

      setPricingPlans(plansData.pricingPlans || [])
      setAvailableSlots(slotsData.availability || [])

      setBookingMessage('')

    } catch (error) {
      setBookingMessage(error.message)
    }
  }
 
  // PARENT BOOKING FUNCTIONS END

  const submitBooking = async () => {
    if (!selectedChildId || !selectedPlanId || !selectedSlotId) {
      setBookingMessage('Please select your child, care plan and available slot.')
      return
    }

    const slot = availableSlots.find(
      (item) => item._id === selectedSlotId
    )

    if (!slot) {
      setBookingMessage('Please select a valid availability slot.')
      return
    }

    setBookingLoading(true)
    setBookingMessage('Creating your booking...')

    try {
      const slotDate = new Date(slot.date)

      const [startHour, startMinute] = slot.startTime.split(':').map(Number)
      const [endHour, endMinute] = slot.endTime.split(':').map(Number)

      const year = slotDate.getUTCFullYear()
      const month = slotDate.getUTCMonth()
      const day = slotDate.getUTCDate()

      const startDate = new Date(
        year, month, day, startHour, startMinute
      )

      const endDate = new Date(
        year, month, day, endHour, endMinute
      )

      const response = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          childId: selectedChildId,
          providerId: selectedCenter._id,
          pricingPlanId: selectedPlanId,
          availabilityId: selectedSlotId,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Booking failed.')
      }

      setBookingMessage('Booking request submitted successfully!')
      setSelectedChildId('')
      setSelectedPlanId('')
      setSelectedSlotId('')

    } catch (error) {
      setBookingMessage(error.message)
    } finally {
      setBookingLoading(false)
    }
  }

  const loadMyBookings = async () => {
    setBookingHistoryLoading(true)

    try {
      const response = await fetch(`${API}/bookings/my-bookings`, {
        headers: getAuthHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load booking history.')
      }

      setMyBookings(Array.isArray(data) ? data : data.bookings || [])
    } catch (error) {
      setBookingMessage(error.message)
    } finally {
      setBookingHistoryLoading(false)
    }
  }

  const cancelMyBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return
    }

    try {
      const response = await fetch(`${API}/bookings/${bookingId}/cancel`, {
        method: 'PUT',
        headers: getAuthHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not cancel booking.')
      }

      setBookingMessage('Booking cancelled successfully!')
      await loadMyBookings()
    } catch (error) {
      setBookingMessage(error.message)
    }
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <a href="#" className="logo">🌱 Little Steps</a>

        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#philosophy">About</a>
          <a href="#services">Services</a>
          <a href="#safety">Safety</a>
          <a href="#pricing">Pricing</a>

          {isLoggedIn && (
            <button
              className="dashboard-nav-btn"
              onClick={openDashboard}
            >
              Dashboard
            </button>
          )}
        </div>

        <div className="nav-buttons">
          {isLoggedIn ? (
            <button className="login-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <button className="login-btn" onClick={() => setAuthMode('login')}>
                Login
              </button>
              <button className="register-btn" onClick={() => setAuthMode('register')}>
                Get Started
              </button>
            </>
          )}
        </div>
      </nav>

      {showDashboard && isLoggedIn && (
        <section className="parent-dashboard">
          <div className="dashboard-heading">
            <div>
              <span className="eyebrow">PARENT ACCOUNT</span>
              <h2>Welcome to your Dashboard!</h2>
              <p>Manage your family and childcare activities.</p>
            </div>

            <button
              className="secondary-btn"
              onClick={() => setShowDashboard(false)}
            >
              Back to Home
            </button>
          </div>

          {dashboardLoading && <p>Loading your dashboard...</p>}

          {dashboardMessage && (
            <p className="dashboard-message">{dashboardMessage}</p>
          )}

         
          {parentProfile && (
            <div className="dashboard-card">
              <div className="profile-card-heading">
                <h3>My Profile</h3>

                {!isEditingProfile && (
                  <button
                    className="edit-child-btn"
                    onClick={() => setIsEditingProfile(true)}
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form className="child-form" onSubmit={updateParentProfile}>
                  <input
                    type="text"
                    placeholder="Full name"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                  />

                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                  />

                  <p>Email: {parentProfile.email}</p>

                  <button className="primary-btn" type="submit">
                    Save Changes
                  </button>

                  <button
                    type="button"
                    className="delete-child-btn"
                    onClick={() => {
                      setIsEditingProfile(false)
                      setProfileForm({
                        name: parentProfile.name || '',
                        phone: parentProfile.phone || '',
                      })
                    }}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <p><strong>Name:</strong> {parentProfile.name}</p>
                  <p><strong>Email:</strong> {parentProfile.email}</p>
                  <p><strong>Phone:</strong> {parentProfile.phone || 'Not added'}</p>
                </>
              )}
            </div>
          )}

          <div className="dashboard-card">
            <h3>My Children</h3>

            {children.length === 0 ? (
              <p>No child profiles added yet.</p>
            ) : (
              <div className="children-list">
                {children.map((child) => (
                  <div className="child-item" key={child._id}>
                    <div>
                      <h4>{child.name}</h4>
                      <p>Date of birth: {child.dateOfBirth?.slice(0, 10)}</p>
                      <p>Gender: {child.gender || 'Not specified'}</p>
                      <p>
                        Special requirements:{' '}
                        {child.specialRequirements || 'None'}
                      </p>
                    </div>

                    <div className="child-actions">
                      <button
                        type="button"
                        className="edit-child-btn"
                        onClick={() => editChild(child)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-child-btn"
                        onClick={() => deleteChild(child._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <h3>{editingChildId ? 'Edit Child Profile' : 'Add Child Profile'}</h3>

            <form className="child-form" id="child-form" onSubmit={addChild}>
              <input
                type="text"
                placeholder="Child's full name"
                required
                value={childForm.name}
                onChange={(e) =>
                  setChildForm({ ...childForm, name: e.target.value })
                }
              />

              <label>Date of birth</label>
              <input
                type="date"
                required
                value={childForm.dateOfBirth}
                onChange={(e) =>
                  setChildForm({ ...childForm, dateOfBirth: e.target.value })
                }
              />

              <select
                required
                value={childForm.gender}
                onChange={(e) =>
                  setChildForm({ ...childForm, gender: e.target.value })
                }
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <textarea
                placeholder="Special requirements (optional)"
                value={childForm.specialRequirements}
                onChange={(e) =>
                  setChildForm({
                    ...childForm,
                    specialRequirements: e.target.value,
                  })
                }
              />

              <button className="primary-btn" type="submit">
                {editingChildId ? 'Update Child' : 'Add Child'}
              </button>
            </form>
          </div>
          <div className="dashboard-card booking-history">
            <div className="booking-history-header">
              <h2>My Booking History</h2>
              <button onClick={loadMyBookings}>
                Refresh
              </button>
            </div>

            {bookingHistoryLoading && <p>Loading bookings...</p>}

            {!bookingHistoryLoading && myBookings.length === 0 && (
              <p>No bookings found yet.</p>
            )}

            <div className="booking-history-list">
              {myBookings.map((booking) => (
                <div className="booking-history-item" key={booking._id}>
                  <h3>
                    {booking.provider?.businessName || 'Daycare Centre'}
                  </h3>

                  <p>
                    Child: {booking.child?.name || 'Child'}
                  </p>

                  <p>
                    Plan: {booking.pricingPlan?.planName || booking.serviceType}
                  </p>

                  <p>
                    Start: {booking.startDate
                      ? new Date(booking.startDate).toLocaleString()
                      : 'Not available'}
                  </p>

                  <p>
                    Amount: ₹{booking.totalAmount}
                  </p>

                  <p>
                    Status: <strong>{booking.status}</strong>
                  </p>

                  {booking.status === 'pending' && (
                    <button
                      className="cancel-booking-btn"
                      onClick={() => cancelMyBooking(booking._id)}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="tagline">CARE THAT NEVER STOPS</span>

          <h1>
            Compassionate and
            <br /> Professional Care for
            <br /> Your <span>Little Ones.</span>
          </h1>

          <p>
            Connecting families with nurturing childcare providers
            to ensure every child feels safe, happy and loved.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={() => document.getElementById('search').scrollIntoView({ behavior: 'smooth' })}
            >
              Find Childcare →
            </button>

            <button
              className="secondary-btn"
              onClick={() => document.getElementById('services').scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Services
            </button>
          </div>

          <div className="trust-text">
            ✓ Trusted care &nbsp; ✓ Flexible timings &nbsp; ✓ Family first
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://www.talentfeather.com/images/baby.jpg"
            alt="Parent spending time with child"
          />
          <div className="hero-image-label">
            <strong>A safe place to grow</strong>
            <span>Every little step matters.</span>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="philosophy" id="philosophy">
        <div className="section-heading">
          <span className="eyebrow">OUR PHILOSOPHY</span>
          <h2>Childcare with love, care and purpose.</h2>
          <p>More than childcare. A nurturing beginning for every child.</p>
        </div>

        <div className="philosophy-grid">
          {philosophy.map((item) => (
            <article className="philosophy-card" key={item.title}>
              <img src={item.image} alt={item.title} />
              <div className="card-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="services" id="services">
        <div className="section-heading">
          <span className="eyebrow">WHAT WE OFFER</span>
          <h2>Care that fits your family's life.</h2>
          <p>Flexible childcare options for every stage and schedule.</p>
        </div>

        <div className="service-cards">
          {services.map(([icon, title, description]) => (
            <article className="service-card" key={title}>
              <span>{icon}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Search */}
      <section className="search-section" id="search">
        <div className="section-heading">
          <span className="eyebrow">FIND YOUR CHILDCARE</span>
          <h2>Find the right care for your little one.</h2>
          <p>Discover childcare providers that match your needs.</p>
        </div>

        <form className="search-form" onSubmit={searchCenters}>
          <input
            name="city"
            value={filters.city}
            onChange={updateFilter}
            placeholder="Enter your city"
          />

          <select name="ageGroup" value={filters.ageGroup} onChange={updateFilter}>
            <option value="">All age groups</option>
            <option value="infant">Infant</option>
            <option value="toddler">Toddler</option>
            <option value="preschool">Preschool</option>
          </select>

          <select name="careTiming" value={filters.careTiming} onChange={updateFilter}>
            <option value="">Any timing</option>
            <option value="day">Day care</option>
            <option value="night">Night care</option>
            <option value="emergency">Emergency care</option>
          </select>

          <label className="check-label">
            <input
              type="checkbox"
              name="is24x7"
              checked={filters.is24x7}
              onChange={updateFilter}
            />
            24×7 availability
          </label>

          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search Centers →'}
          </button>
        </form>

        {error && <p className="search-error">{error}</p>}

        <div className="search-results">
          {centers.map((center) => (
            <article className="search-result-card" key={center._id}>
              <img
                src={
                  center.photos?.[0]?.imageUrl?.includes('example.com')
                    ? 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=900'
                    : center.photos?.[0]?.imageUrl ||
                      'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=900'
                }
                alt={center.businessName}
              />
              <div className="result-content">
                {center.isApproved && <span className="verified">✓ Verified provider</span>}
                <h3>{center.businessName}</h3>
                <p>📍 {center.address}, {center.city}</p>
                <p>{center.is24x7 ? '24×7 care available' : 'Childcare services'}</p>
                <p>Age groups: {center.ageGroups?.join(', ') || 'Contact center'}</p>
              </div>
              <button
                className="book-now-btn"
                onClick={() => openBooking(center)}
              >
                Book Now
              </button>
            </article>
          ))}
        </div>

        {selectedCenter && (
          <div className="booking-panel">
            <h2>Book {selectedCenter.businessName}</h2>

            <p>{bookingMessage}</p>

            <label>Select Child</label>
            <select
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
            >
              <option value="">Choose your child</option>
              {children.map((child) => (
                <option key={child._id} value={child._id}>
                  {child.name}
                </option>
              ))}
            </select>

            <label>Select Care Plan</label>
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
            >
              <option value="">Choose a plan</option>
              {pricingPlans.map((plan) => (
                <option key={plan._id} value={plan._id}>
                  {plan.planName} - ₹{plan.price} ({plan.serviceType})
                </option>
              ))}
            </select>

            <label>Select Available Slot</label>
            <select
              value={selectedSlotId}
              onChange={(e) => setSelectedSlotId(e.target.value)}
            >
              <option value="">Choose a slot</option>
              {availableSlots.map((slot) => (
                <option key={slot._id} value={slot._id}>
                  {new Date(slot.date).toLocaleDateString()} | {slot.startTime} - {slot.endTime}
                </option>
              ))}
            </select>

            <button onClick={submitBooking}>
              Confirm Booking
            </button>

            <button onClick={() => setSelectedCenter(null)}>
              Close
            </button>
          </div>
        )}

        {!loading && centers.length === 0 && !error && (
          <p className="search-message">
            Search for childcare centers to see matching providers.
          </p>
        )}
      </section>

      {/* Safety */}
      <section className="safety" id="safety">
        <div className="safety-content">
          <span className="eyebrow">YOUR CHILD'S SAFETY FIRST</span>
          <h2>Care you can feel confident about.</h2>
          <p>
            We believe every child deserves a safe, secure and
            nurturing environment.
          </p>

          <ul>
            <li>✓ Provider verification</li>
            <li>✓ Caregiver qualification checks</li>
            <li>✓ Safety and infrastructure information</li>
            <li>✓ First-aid facilities</li>
            <li>✓ Parent reviews and feedback</li>
          </ul>
        </div>

        <div className="safety-image">
          <img
            src="https://images.unsplash.com/photo-1607453998774-d533f65dac99?w=900"
            alt="Caregiver with children"
          />
        </div>
      </section>

      {/* Pricing */}
      <section className="pricing" id="pricing">
        <div className="section-heading">
          <span className="eyebrow">FLEXIBLE CHILDCARE</span>
          <h2>Plans that fit your schedule.</h2>
          <p>Choose the childcare duration that works for your family.</p>
        </div>

        <div className="pricing-grid">
          <article className="price-card">
            <span>01</span>
            <h3>Hourly Care</h3>
            <p>Flexible care for short visits and busy schedules.</p>
            <strong>Pay per hour</strong>
          </article>

          <article className="price-card featured-price">
            <span>02</span>
            <h3>Daily Care</h3>
            <p>Reliable childcare for your daily routine.</p>
            <strong>Pay per day</strong>
          </article>

          <article className="price-card">
            <span>03</span>
            <h3>Monthly Care</h3>
            <p>Consistent childcare for long-term needs.</p>
            <strong>Monthly plans</strong>
          </article>
        </div>
      </section>

      {/* Call to action */}
      <section className="final-cta">
        <h2>Every little step deserves big care.</h2>
        <p>Find a trusted childcare provider for your family today.</p>
        <button
          className="cta-button"
          onClick={() => document.getElementById('search').scrollIntoView({ behavior: 'smooth' })}
        >
          Find Childcare →
        </button>
      </section>

      {/* Footer */}
      <footer id="contact">
        <h2>🌱 Little Steps</h2>
        <p>Every child deserves care, comfort and a happy beginning.</p>
        <p>© 2026 Little Steps. All rights reserved.</p>
      </footer>

      {authMode && (
        <div className="auth-overlay">
          <div className="auth-modal">

            <button
              className="auth-close"
              onClick={() => setAuthMode('')}
            >
              ×
            </button>

            <h2>
              {authMode === 'login' ? 'Welcome Back!' : 'Join Little Steps'}
            </h2>

            <p>
              {authMode === 'login'
                ? 'Login to continue your childcare journey.'
                : 'Create your parent account today.'}
            </p>

            <form onSubmit={handleAuth}>
              {authMode === 'register' && (
                <input
                  type="text"
                  placeholder="Your full name"
                  required
                  value={authData.name}
                  onChange={(e) =>
                    setAuthData({ ...authData, name: e.target.value })
                  }
                />
              )}

              <input
                type="email"
                placeholder="Email address"
                required
                value={authData.email}
                onChange={(e) =>
                  setAuthData({ ...authData, email: e.target.value })
                }
              />

              <input
                type="password"
                placeholder="Password"
                required
                minLength={6}
                value={authData.password}
                onChange={(e) =>
                  setAuthData({ ...authData, password: e.target.value })
                }
              />

              <button className="primary-btn" type="submit" disabled={authLoading}>
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Login'
                    : 'Create Account'}
              </button>
            </form>

            {authMessage && (
              <p className="auth-message">{authMessage}</p>
            )}

            <p className="auth-switch">
              {authMode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login')
                  setAuthMessage('')
                }}
              >
                {authMode === 'login' ? ' Register' : ' Login'}
              </button>
            </p>

          </div>
        </div>
      )}
    </div>
  )
}

export default App
