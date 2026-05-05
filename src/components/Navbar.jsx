import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setShowMobileMenu(false)
  }, [location])

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const navLinks = [
    { path: '/explore', label: 'Explore' },
    { path: '/contribute', label: 'Contribute' },
  ]
  const userLinks = [{ path: '/saved', label: 'My Trips' }]

  return (
    <>
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-pearl-100/98 backdrop-blur-lg shadow-precision border-b border-steel-200'
          : 'bg-pearl-100 border-b border-steel-200'
      }`}>
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/icon_from_logo.png"
                alt=""
                className="h-9 w-9 flex-shrink-0 object-contain"
                onError={(e) => { e.target.style.display = 'none' }}
              />
              <span className="font-display text-xl font-normal tracking-tight text-midnight-900">
                VoyagePilot
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? 'text-midnight-900'
                      : 'text-steel-500 hover:text-midnight-900'
                  }`}
                >
                  {link.label}
                  {isActive(link.path) && (
                    <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-sapphire-500 rounded-full" />
                  )}
                </Link>
              ))}

              {user && userLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? 'text-midnight-900'
                      : 'text-steel-500 hover:text-midnight-900'
                  }`}
                >
                  {link.label}
                  {isActive(link.path) && (
                    <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-sapphire-500 rounded-full" />
                  )}
                </Link>
              ))}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <Link
                    to="/notifications"
                    className="relative p-2 text-steel-400 hover:text-steel-700 hover:bg-steel-100 rounded-lg transition-colors hidden sm:block"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sapphire-500 rounded-full" />
                  </Link>

                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setShowDropdown(!showDropdown)}
                      className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-steel-100 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-full bg-sapphire-500 text-white font-medium text-sm flex items-center justify-center">
                        {getInitials(user.name)}
                      </div>
                      <svg className={`w-4 h-4 text-steel-400 transition-transform hidden sm:block ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {showDropdown && (
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-precision-lg border border-steel-200 py-2 z-50">
                        <div className="px-4 py-3 border-b border-steel-100">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-sapphire-500 text-white font-medium flex items-center justify-center">
                              {getInitials(user.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-midnight-900 truncate">{user.name}</p>
                              <p className="text-sm text-steel-500 truncate">{user.email}</p>
                            </div>
                          </div>
                        </div>
                        <div className="py-2">
                          {[
                            { to: '/saved', label: 'My Trips', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
                            { to: '/notifications', label: 'Notifications', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
                            { to: '/settings', label: 'Settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z' },
                          ].map(({ to, label, icon }) => (
                            <Link key={to} to={to} onClick={() => setShowDropdown(false)} className="flex items-center gap-3 px-4 py-2.5 text-steel-700 hover:bg-steel-50 transition-colors">
                              <svg className="w-5 h-5 text-steel-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                              </svg>
                              <span>{label}</span>
                            </Link>
                          ))}
                        </div>
                        <div className="border-t border-steel-100 pt-2">
                          <button
                            onClick={() => { logout(); setShowDropdown(false) }}
                            className="flex items-center gap-3 w-full px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span>Sign out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="hidden md:flex items-center gap-3">
                  <Link to="/login" className="px-4 py-2.5 text-sm text-steel-600 hover:text-midnight-900 font-medium transition-colors">
                    Log in
                  </Link>
                  <Link to="/register" className="px-5 py-2.5 bg-sapphire-500 text-white rounded-lg text-sm font-medium hover:bg-sapphire-600 transition-colors">
                    Get Started
                  </Link>
                </div>
              )}

              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden p-2 text-steel-500 hover:text-steel-700 hover:bg-steel-100 rounded-lg transition-colors"
              >
                {showMobileMenu ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="md:hidden border-t border-steel-200 bg-pearl-100">
            <div className="max-w-screen-2xl mx-auto px-6 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.path) ? 'bg-sapphire-50 text-sapphire-700' : 'text-steel-600 hover:bg-steel-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user ? (
                <>
                  {userLinks.map((link) => (
                    <Link key={link.path} to={link.path} className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${isActive(link.path) ? 'bg-sapphire-50 text-sapphire-700' : 'text-steel-600 hover:bg-steel-50'}`}>
                      {link.label}
                    </Link>
                  ))}
                  <Link to="/settings" className="block px-4 py-3 rounded-lg text-sm font-medium text-steel-600 hover:bg-steel-50 transition-all">Settings</Link>
                  <div className="border-t border-steel-200 pt-2 mt-2">
                    <button onClick={logout} className="block w-full text-left px-4 py-3 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors font-medium">Sign out</button>
                  </div>
                </>
              ) : (
                <div className="border-t border-steel-200 pt-4 mt-2 space-y-2">
                  <Link to="/login" className="block w-full px-4 py-3 text-center text-steel-700 border border-steel-300 rounded-lg text-sm font-medium hover:bg-steel-50 transition-colors">Log in</Link>
                  <Link to="/register" className="block w-full px-4 py-3 text-center bg-sapphire-500 text-white rounded-lg text-sm font-medium hover:bg-sapphire-600 transition-colors">Get Started</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  )
}
