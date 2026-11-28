import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { useAuth } from '../../lib/store'
import { useApi } from '../../lib/hooks'
import { money } from '../../lib/format'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'

export default function BookingConfirm() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const [q] = useSearchParams()

  // Get booking details from query params or API
  const bookingId = q.get('bookingId')
  const fare = q.get('fare')
  const tripId = q.get('tripId')

  // Fetch booking details from backend
  useEffect(() => {
    if (bookingId) {
      api.get(`/api/bookings/${bookingId}`).then((res) => {
        // Booking fetched successfully - show confirmation
      }).catch((e) => {
        toast(e.message || 'Booking not found')
        nav('/app')
      })
    }
  }, [bookingId])

  // If we have booking info in URL, display it
  if (bookingId && fare && tripId) {
    return (
      <>
        <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
        <h1>{t('booking.confirmation')}</h1>
        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 48, margin: '24px 0' }}>🎫</div>
          <h2>{t('booking.confirmed')}</h2>
          <p className="mut">{t('booking.bookingRef')} {bookingId}</p>
          <p className="mut">{t('booking.fare')} {fare} EGP</p>
          <p className="mut">{t('booking.trip')} (Trip ID: {tripId})</p>
          <div style={{ fontSize: 24, margin: '16px 0' }}>📱</div>
          <p className="mut" style={{ fontSize: 18, color: 'var(--primary)' }}>
            {t('booking.qrTicket')} QR-{bookingId}
          </p>
          <p className="mut">{t('booking.validFor24h')}</p>
          <Button onClick={() => nav('/app')}>{t('common.home')}</Button>
        </div>
      </>
    )
  }

  // Default: show instructions
  return (
    <>
      <Link className="back" to="/app" style={{ textDecoration: 'none', display: 'inline-block' }}>{lang === 'ar' ? '›' : '‹'} {t('common.back')}</Link>
      <h1>{t('booking.confirmation')}</h1>
      <p className="mut">{t('booking.waitingForBooking')}</p>
      <p className="mut">{t('booking.completedTrip')}</p>
      <Button onClick={() => nav('/app/search')}>{t('common.searchTrips')}</Button>
    </>
  )
}