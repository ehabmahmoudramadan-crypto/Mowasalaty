import { NavLink } from 'react-router-dom'
import { useI18n } from '../../i18n'

const ic = (d) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
)
export const ICONS = {
  home: '<path d="M3 11l9-8 9 8v10H15v-6H9v6H3z"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  trips: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  qr: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16"/>',
}
export const Icon = ({ name }) => ic(ICONS[name])

const ITEMS = [['home', '/app', true], ['wallet', '/app/wallet'], ['trips', '/app/trips'], ['account', '/app/account']]

export default function TabBar() {
  const { t } = useI18n()
  return (
    <nav className="tabbar">
      {ITEMS.map(([k, to, end]) => (
        <NavLink key={k} to={to} end={end} className={({ isActive }) => `tab ${isActive ? 'on' : ''}`}>
          <Icon name={k} />{t(`nav.${k}`)}
        </NavLink>
      ))}
    </nav>
  )
}
