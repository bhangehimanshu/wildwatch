import { Link, NavLink } from 'react-router-dom'

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" to="/"><span className="brand-mark">⌁</span><span>Wildwatch</span></Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Community map</NavLink>
        <NavLink to="/admin">Department access</NavLink>
      </nav>
    </header>
  )
}
