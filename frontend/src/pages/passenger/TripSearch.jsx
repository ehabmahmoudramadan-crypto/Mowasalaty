import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useApi } from '../../lib/hooks'
import { useAuth } from '../../lib/store'
import { money } from '../../lib/format'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'

export default function TripSearch() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const routes = useApi('/routes')
  const [q] = useSearchParams()
  const origin = q.get('origin') || ''
  const destination = q.get('destination') || ''
  const date = q.get('date') || ''
  const passengers = q.get('passengers') || '1'

  if (!routes.data) return <p className="mut">{routes.error || t('common.loading')}</p>

  // Search trips from backend API
  const searchTrips = async () => {
    try {
      const res = await api.get(`/api/bookings/search?origin=${origin}&destination=${destination}&date=${date}&passengers=${passengers}`)
      return res
    } catch (e) {
      toast(e.message || 'Search failed')
      return null
    }
  }

  // Initial search on component mount
  useEffect(() => {
    if (origin || destination) {
      searchTrips()
    }
  }, [origin, destination])

  // If we have search results from backend
  if (routes.data && window.location.search) {
    // Parse search params and display results
    const searchParams = new URLSearchParams(window.location.search)
    const originFromUrl = origin || searchParams.get('origin') || ''
    const destFromUrl = destination || searchParams.get('destination') || ''

    if (originFromUrl && destFromUrl) {
      const searchRes = await searchTrips()
      if (!searchRes || !searchRes.length) {
        return <p className="mut" style={{ color: 'var(--mut)' }}>{t('search.noResults')}</p>
      }

      return (
        <>
          <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
          <h1>{t('search.title')} {originFromUrl} → {destFromUrl}</h1>
          <p className="mut">{t('search.date')} {date || t('common.today')}</p>
          <p className="mut">{t('search.passengers')} {passengers}</p>

          <div className="chips" style={{ marginTop: 8, fontSize: 14 }}>
            {searchRes.map((trip) => {
              const available = trip.availableSeats || trip.capacity
              return (
                <div key={trip.id} className="chip" style={{ flexBasis: '48%', marginBottom: 8 }}>
                  <span>{trip.vehicleCode} ({trip.routeCode})</span>
                  <div>
                    <strong>{trip.companyName}</strong> - {trip.fare} EGP
                  </div>
                  <div>
                    Available: {available} / {trip.totalSeats}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Select trip button for each result - simplified */}
          {/* In a full implementation, each trip would have a "Select" button */}
          {searchRes.length > 0 && (
            <Button onClick={() => nav('/app/booking/hold', { state: { tripId: searchRes[0].id } })}>
              {t('common.select')}
            </Button>
          )}
        </>
      )
    }
  }

  // Default view: trip search form
  return (
    <>
      <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('search.title')}</h1>
      <p className="mut">{t('search.subtitle')}</p>

      <div className="card" style={{ maxWidth: 400, margin: '0 auto' }}>
        <form onSubmit={(e) => {
          e.preventDefault()
          const originVal = document.getElementById('origin').value
          const destVal = document.getElementById('destination').value
          const dateVal = document.getElementById('date').value || new Date().toISOString().split('T')[0]
          const passVal = document.getElementById('passengers').value || '1'
          nav(`/app/search?origin=${originVal}&destination=${destVal}&date=${dateVal}&passengers=${passVal}`)
        }}>
          <div className="form-group">
            <label>{t('search.origin')}</label>
            <input type="text" id="origin" placeholder="من..." className="input" required />
          </div>
          <div className="form-group">
            <label>{t('search.destination')}</label>
            <input type="text" id="destination" placeholder="إلى..." className="input" required />
          </div>
          <div className="form-group">
            <label>{t('search.date')}</label>
            <input type="date" id="date" className="input" required />
          </div>
          <div className="form-group">
            <label>{t('search.passengers')}</label>
            <input type="number" id="passengers" min="1" value={passengers} className="input" required />
          </div>
          <Button type="submit" style={{ width: '100%' }}>
            {t('search.search')}
          </Button>
        </form>
      </div>
    </>
  )
}