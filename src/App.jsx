import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import ErrorBoundary from './components/ErrorBoundary'
import ApiErrorToaster from './components/ApiErrorToaster'
import CookieConsent from './components/CookieConsent'
import { ToastProvider } from './context/ToastContext'

const Home = lazy(() => import('./pages/Home'))
const Explore = lazy(() => import('./pages/Explore'))
const Region = lazy(() => import('./pages/Region'))
const City = lazy(() => import('./pages/City'))
const Contribute = lazy(() => import('./pages/Contribute'))
const ActivityDetail = lazy(() => import('./pages/ActivityDetail'))
const SavedTrips = lazy(() => import('./pages/SavedTrips'))
const TripPlanner = lazy(() => import('./pages/TripPlanner'))
const SmartPlannerPage = lazy(() => import('./pages/SmartPlannerPage'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Settings = lazy(() => import('./pages/Settings'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Profile = lazy(() => import('./pages/Profile'))
const UpgradeSuccess = lazy(() => import('./pages/UpgradeSuccess'))
const UpgradeCancel = lazy(() => import('./pages/UpgradeCancel'))
const Press = lazy(() => import('./pages/Press'))
const Blog = lazy(() => import('./pages/Blog'))
const About = lazy(() => import('./pages/About'))
const Careers = lazy(() => import('./pages/Careers'))
const Help = lazy(() => import('./pages/Help'))
const Contact = lazy(() => import('./pages/Contact'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const Admin = lazy(() => import('./pages/Admin'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: 'var(--luxury-gold)' }} />
    </div>
  )
}

// Pages that should have the footer
const pagesWithFooter = ['/', '/explore', '/search', '/contribute', '/login', '/register', '/press', '/blog', '/about', '/careers', '/help', '/contact', '/privacy', '/terms']

function App() {
  const location = useLocation()
  const showFooter = pagesWithFooter.some(
    (path) => location.pathname === path || location.pathname.startsWith('/region') || location.pathname.startsWith('/city')
  )

  return (
    <ToastProvider>
      <ApiErrorToaster />
      <CookieConsent />
      <ErrorBoundary>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--luxury-cream)' }}>
          <Navbar />
          <main className="flex-1 flex flex-col">
            <Suspense fallback={<PageLoader />}>
              <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/region/:regionName" element={<Region />} />
              <Route path="/city/:cityName" element={<City />} />
              <Route path="/search" element={<Explore />} />
              <Route path="/plan" element={<Explore />} />
              <Route path="/contribute" element={<Contribute />} />
              <Route path="/press" element={<Press />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<Blog />} />
              <Route path="/about" element={<About />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/help" element={<Help />} />
              <Route path="/help/:articleSlug" element={<Help />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/profile/:userId" element={<Profile />} />
              <Route path="/activity/:id" element={<ActivityDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route
                path="/saved"
                element={
                  <ProtectedRoute>
                    <SavedTrips />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/smart-planner"
                element={
                  <ProtectedRoute>
                    <SmartPlannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trip/:tripId"
                element={
                  <ProtectedRoute>
                    <TripPlanner />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upgrade/success"
                element={
                  <ProtectedRoute>
                    <UpgradeSuccess />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upgrade/cancel"
                element={
                  <ProtectedRoute>
                    <UpgradeCancel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <Admin />
                  </AdminRoute>
                }
              />
              </Routes>
            </Suspense>
          </main>
          {showFooter && <Footer />}
        </div>
      </ErrorBoundary>
    </ToastProvider>
  )
}

export default App
