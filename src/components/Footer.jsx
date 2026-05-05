import { Link } from 'react-router-dom'

export default function Footer() {
  const footerLinks = [
    { label: 'Explore', path: '/explore' },
    { label: 'Contribute', path: '/contribute' },
    { label: 'About', path: '/about' },
    { label: 'Help', path: '/help' },
    { label: 'Privacy', path: '/privacy' },
    { label: 'Terms', path: '/terms' },
  ]

  return (
    <footer className="border-t border-steel-200 bg-midnight-900">
      <div className="max-w-screen-2xl mx-auto px-6 lg:px-12 py-7">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Link to="/" className="font-display text-lg font-normal text-pearl-100 tracking-tight">
            VoyagePilot
          </Link>
          <nav className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                to={link.path}
                className="text-steel-400 hover:text-sapphire-300 text-sm font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-steel-500 text-xs">
            © {new Date().getFullYear()} VoyagePilot
          </p>
        </div>
      </div>
    </footer>
  )
}
