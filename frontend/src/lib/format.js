export const money = (n, lang = 'en') => (lang === 'ar' ? 'ج.م ' : 'EGP ') + Number(n).toFixed(2)

export const shortDate = (d, lang = 'en') =>
  new Date(d).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' })

export const timeOnly = (d, lang = 'en') =>
  new Date(d).toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' })

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'driver' ? '/driver' : '/app')
