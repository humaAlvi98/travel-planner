import { useState, useMemo } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tripService } from '../services/api'
import { useToast } from '../context/ToastContext'

// Booking categories - these are the things that actually need reservations
const BOOKING_CATEGORIES = {
  accommodation: {
    label: 'Accommodation',
    icon: '🏨',
    color: 'purple',
    platforms: [
      { name: 'Airbnb', url: 'https://www.airbnb.com/s/' },
      { name: 'Booking.com', url: 'https://www.booking.com/searchresults.html?ss=' },
      { name: 'Hotels.com', url: 'https://www.hotels.com/search.do?q=' },
    ],
  },
  flight: {
    label: 'Flights',
    icon: '✈️',
    color: 'blue',
    platforms: [
      { name: 'Google Flights', url: 'https://www.google.com/travel/flights' },
      { name: 'Kayak', url: 'https://www.kayak.com/flights' },
      { name: 'Skyscanner', url: 'https://www.skyscanner.com/' },
    ],
  },
  car: {
    label: 'Rental Car',
    icon: '🚗',
    color: 'amber',
    platforms: [
      { name: 'Turo', url: 'https://turo.com/search' },
      { name: 'Kayak', url: 'https://www.kayak.com/cars' },
      { name: 'Enterprise', url: 'https://www.enterprise.com/' },
    ],
  },
  restaurant: {
    label: 'Restaurant',
    icon: '🍽️',
    color: 'orange',
    platforms: [
      { name: 'OpenTable', url: 'https://www.opentable.com/s?term=' },
      { name: 'Resy', url: 'https://resy.com/' },
      { name: 'Yelp', url: 'https://www.yelp.com/search?find_desc=restaurants&find_loc=' },
    ],
  },
  experience: {
    label: 'Tour/Experience',
    icon: '🎟️',
    color: 'pink',
    platforms: [
      { name: 'Viator', url: 'https://www.viator.com/searchResults/all?text=' },
      { name: 'GetYourGuide', url: 'https://www.getyourguide.com/s/?q=' },
      { name: 'Airbnb Experiences', url: 'https://www.airbnb.com/s/experiences?query=' },
    ],
  },
}

const STATUS_OPTIONS = [
  { id: 'needed', label: 'Need to Book', color: 'amber' },
  { id: 'booked', label: 'Booked', color: 'green' },
  { id: 'not_needed', label: 'Not Needed', color: 'gray' },
]

function BookingItem({ item, onUpdate, onDelete, city }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [editData, setEditData] = useState(item)
  const category = BOOKING_CATEGORIES[item.category]

  const statusColor = item.status === 'booked' ? 'green' : item.status === 'needed' ? 'amber' : 'gray'

  const handleSave = () => {
    onUpdate(editData)
    setIsExpanded(false)
  }

  return (
    <div className={`border-2 rounded-xl overflow-hidden transition-all ${
      item.status === 'booked' ? 'border-green-200 bg-green-50/50' :
      item.status === 'needed' ? 'border-amber-200 bg-amber-50/50' :
      'border-steel-200 bg-pearl-100/50'
    }`}>
      {/* Header - always visible */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{category?.icon || '📋'}</span>
            <div>
              <div className="font-medium text-midnight-900">{item.name}</div>
              <div className="text-sm text-steel-500">
                {item.dates || category?.label}
                {item.confirmationNumber && (
                  <span className="ml-2 text-green-600 font-mono">#{item.confirmationNumber}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              statusColor === 'green' ? 'bg-green-100 text-green-700' :
              statusColor === 'amber' ? 'bg-amber-50 text-amber-700' :
              'bg-steel-100 text-steel-600'
            }`}>
              {item.status === 'booked' ? '✓ Booked' : item.status === 'needed' ? '! To Book' : '− Not Needed'}
            </span>
            <svg className={`w-5 h-5 text-steel-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Expanded details */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-steel-100 pt-4 space-y-4">
          {/* Status toggle */}
          <div>
            <label className="block text-sm font-medium text-steel-700 mb-2">Status</label>
            <div className="flex gap-2">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status.id}
                  onClick={() => setEditData({ ...editData, status: status.id })}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    editData.status === status.id
                      ? status.color === 'green' ? 'bg-green-500 text-white' :
                        status.color === 'amber' ? 'bg-amber-500 text-white' :
                        'bg-pearl-1000 text-white'
                      : 'bg-steel-100 text-steel-600 hover:bg-steel-200'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </div>

          {/* Booking details */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-steel-700 mb-1">Confirmation #</label>
              <input
                type="text"
                value={editData.confirmationNumber || ''}
                onChange={(e) => setEditData({ ...editData, confirmationNumber: e.target.value })}
                className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm"
                placeholder="ABC123..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-steel-700 mb-1">Cost</label>
              <input
                type="text"
                value={editData.cost || ''}
                onChange={(e) => setEditData({ ...editData, cost: e.target.value })}
                className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm"
                placeholder="$0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-steel-700 mb-1">Booking Link</label>
            <input
              type="url"
              value={editData.bookingUrl || ''}
              onChange={(e) => setEditData({ ...editData, bookingUrl: e.target.value })}
              className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm"
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-steel-700 mb-1">Notes</label>
            <textarea
              value={editData.notes || ''}
              onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-steel-200 rounded-lg text-sm"
              rows={2}
              placeholder="Check-in time, special requests..."
            />
          </div>

          {/* Quick booking links */}
          {category?.platforms && (
            <div>
              <label className="block text-sm font-medium text-steel-700 mb-2">Book on</label>
              <div className="flex flex-wrap gap-2">
                {category.platforms.map((platform) => (
                  <a
                    key={platform.name}
                    href={`${platform.url}${encodeURIComponent(city || '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-white border border-steel-200 text-steel-700 rounded-lg text-sm hover:bg-pearl-100 transition-colors"
                  >
                    {platform.name} ↗
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-between pt-2">
            <button
              onClick={() => onDelete(item.id)}
              className="text-red-600 text-sm hover:underline"
            >
              Remove
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => setIsExpanded(false)}
                className="px-4 py-2 text-steel-600 text-sm hover:bg-steel-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-midnight-900 text-pearl-100 text-sm rounded-lg hover:bg-midnight-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AddBookingModal({ isOpen, onClose, onAdd, city, existingCategories }) {
  const [category, setCategory] = useState('accommodation')
  const [name, setName] = useState('')
  const [dates, setDates] = useState('')

  if (!isOpen) return null

  const handleAdd = () => {
    if (!name.trim()) return
    onAdd({
      id: `booking_${Date.now()}`,
      category,
      name: name.trim(),
      dates: dates.trim(),
      status: 'needed',
      confirmationNumber: '',
      bookingUrl: '',
      cost: '',
      notes: '',
    })
    setName('')
    setDates('')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-steel-100">
          <h3 className="text-lg font-semibold">Add Booking</h3>
        </div>

        <div className="p-6 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-steel-700 mb-2">Type</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(BOOKING_CATEGORIES).map(([key, cat]) => (
                <button
                  key={key}
                  onClick={() => setCategory(key)}
                  className={`p-3 rounded-xl text-center transition-all ${
                    category === key
                      ? 'bg-steel-100 border-2 border-steel-500'
                      : 'bg-pearl-100 border-2 border-transparent hover:bg-steel-100'
                  }`}
                >
                  <span className="text-2xl block mb-1">{cat.icon}</span>
                  <span className="text-xs font-medium text-steel-700">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-steel-700 mb-1">
              {category === 'accommodation' ? 'Hotel/Airbnb Name' :
               category === 'flight' ? 'Flight (e.g., SEA → SAN)' :
               category === 'car' ? 'Rental Company' :
               category === 'restaurant' ? 'Restaurant Name' :
               'Experience Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border border-steel-200 rounded-xl"
              placeholder={
                category === 'accommodation' ? 'e.g., Hilton Seattle Downtown' :
                category === 'flight' ? 'e.g., Alaska Airlines SEA → SAN' :
                category === 'car' ? 'e.g., Enterprise - Seattle Airport' :
                category === 'restaurant' ? 'e.g., Canlis' :
                'e.g., Space Needle Tickets'
              }
              autoFocus
            />
          </div>

          {/* Dates */}
          <div>
            <label className="block text-sm font-medium text-steel-700 mb-1">
              {category === 'accommodation' ? 'Check-in / Check-out' :
               category === 'flight' ? 'Flight Date' :
               category === 'car' ? 'Pickup / Return' :
               'Date'}
            </label>
            <input
              type="text"
              value={dates}
              onChange={(e) => setDates(e.target.value)}
              className="w-full px-4 py-2.5 border border-steel-200 rounded-xl"
              placeholder={
                category === 'accommodation' ? 'Feb 5-8, 2026' :
                category === 'flight' ? 'Feb 5, 2026' :
                category === 'car' ? 'Feb 5-18, 2026' :
                'Feb 7, 7:30 PM'
              }
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-steel-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-steel-600 hover:bg-steel-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            disabled={!name.trim()}
            className="px-4 py-2 bg-midnight-900 text-pearl-100 rounded-xl hover:bg-midnight-700 disabled:opacity-50"
          >
            Add Booking
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BookingTracker({ tripId, trip }) {
  const [showAddModal, setShowAddModal] = useState(false)
  const [bookings, setBookings] = useState(() => {
    // Initialize with smart defaults based on trip
    const initial = []

    // Add accommodation for each city stay
    if (trip?.cities?.length > 0) {
      trip.cities.forEach((cityInfo, i) => {
        initial.push({
          id: `acc_${i}`,
          category: 'accommodation',
          name: `${cityInfo.city} Accommodation`,
          dates: `${cityInfo.days} nights`,
          status: 'needed',
        })
      })
    } else if (trip?.city) {
      initial.push({
        id: 'acc_0',
        category: 'accommodation',
        name: `${trip.city} Accommodation`,
        dates: `${trip.itinerary?.length || 1} nights`,
        status: 'needed',
      })
    }

    // Add flights if it's a trip (assume needed)
    if (trip?.arrivalCity || trip?.city) {
      initial.push({
        id: 'flight_in',
        category: 'flight',
        name: `Flight to ${trip.arrivalCity || trip.city}`,
        dates: trip.startDate,
        status: 'needed',
      })
      initial.push({
        id: 'flight_out',
        category: 'flight',
        name: `Flight from ${trip.departureCity || trip.city}`,
        dates: trip.endDate,
        status: 'needed',
      })
    }

    // Add rental car if multi-city or road trip
    if (trip?.name?.toLowerCase().includes('to') || trip?.cities?.length > 1) {
      initial.push({
        id: 'car_0',
        category: 'car',
        name: 'Rental Car',
        dates: `${trip.startDate} - ${trip.endDate}`,
        status: 'needed',
      })
    }

    return initial
  })

  const toast = useToast()

  const handleAddBooking = (booking) => {
    setBookings([...bookings, booking])
    toast.success('Booking added!')
  }

  const handleUpdateBooking = (updated) => {
    setBookings(bookings.map(b => b.id === updated.id ? updated : b))
    toast.success('Booking updated!')
  }

  const handleDeleteBooking = (id) => {
    setBookings(bookings.filter(b => b.id !== id))
    toast.success('Booking removed')
  }

  // Group by category
  const groupedBookings = useMemo(() => {
    const groups = {}
    Object.keys(BOOKING_CATEGORIES).forEach(cat => {
      groups[cat] = bookings.filter(b => b.category === cat)
    })
    return groups
  }, [bookings])

  // Stats
  const stats = useMemo(() => {
    const total = bookings.length
    const booked = bookings.filter(b => b.status === 'booked').length
    const needed = bookings.filter(b => b.status === 'needed').length
    return { total, booked, needed }
  }, [bookings])

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-steel-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <span className="text-2xl">🎫</span>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-midnight-900">Bookings & Reservations</h2>
              <p className="text-sm text-steel-500">Track what you need to book for your trip</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Booking
          </button>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-3 bg-steel-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-purple-600 transition-all"
              style={{ width: stats.total > 0 ? `${(stats.booked / stats.total) * 100}%` : '0%' }}
            />
          </div>
          <div className="text-sm font-medium text-steel-600">
            {stats.booked}/{stats.total} booked
          </div>
        </div>

        {stats.needed > 0 && (
          <div className="mt-3 px-3 py-2 bg-sapphire-50 border border-sapphire-200 rounded-lg">
            <span className="text-sapphire-700 text-sm font-medium">
              ⚠️ {stats.needed} booking{stats.needed > 1 ? 's' : ''} still needed
            </span>
          </div>
        )}
      </div>

      {/* Booking Categories */}
      {Object.entries(BOOKING_CATEGORIES).map(([categoryKey, category]) => {
        const items = groupedBookings[categoryKey] || []
        if (items.length === 0) return null

        return (
          <div key={categoryKey} className="bg-white rounded-2xl border border-steel-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-steel-100 flex items-center gap-3">
              <span className="text-2xl">{category.icon}</span>
              <h3 className="font-semibold text-midnight-900">{category.label}</h3>
              <span className="ml-auto text-sm text-steel-500">{items.length} item{items.length > 1 ? 's' : ''}</span>
            </div>
            <div className="p-4 space-y-3">
              {items.map((item) => (
                <BookingItem
                  key={item.id}
                  item={item}
                  onUpdate={handleUpdateBooking}
                  onDelete={handleDeleteBooking}
                  city={trip?.city}
                />
              ))}
            </div>
          </div>
        )
      })}

      {/* Empty state */}
      {bookings.length === 0 && (
        <div className="bg-white rounded-2xl border border-steel-200 p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center">
            <span className="text-3xl">🎫</span>
          </div>
          <h3 className="text-lg font-semibold text-midnight-900 mb-2">No bookings yet</h3>
          <p className="text-steel-500 mb-4">Add accommodations, flights, and reservations</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-medium"
          >
            Add First Booking
          </button>
        </div>
      )}

      {/* Add Modal */}
      <AddBookingModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddBooking}
        city={trip?.city}
      />
    </div>
  )
}
