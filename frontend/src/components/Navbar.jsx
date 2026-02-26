import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          ✦ KnowledgeHub
        </Link>

        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/articles/new" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                New Article
              </NavLink>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                My Articles
              </NavLink>
            </>
          )}
        </div>

        <div className="nav-user">
          {isAuthenticated ? (
            <>
              <div className="nav-avatar" title={user?.username}>
                {user?.username?.[0]?.toUpperCase()}
              </div>
              <button className="nav-btn ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-btn ghost">Login</Link>
              <Link to="/signup" className="nav-btn primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
