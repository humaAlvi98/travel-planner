import { useState } from 'react'
import { Link } from 'react-router-dom'
import { contactService } from '../services/api'
import PageContainer from '../components/PageContainer'

const contactReasons = [
  { id: 'support', label: 'Technical Support', icon: '🔧' },
  { id: 'feedback', label: 'Product Feedback', icon: '💡' },
  { id: 'partnership', label: 'Partnership Inquiry', icon: '🤝' },
  { id: 'press', label: 'Press & Media', icon: '📰' },
  { id: 'other', label: 'Other', icon: '💬' },
]

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    reason: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await contactService.submit(formData)
      setSubmitted(true)
    } catch {
      setError('Failed to send message. Please try again or email us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <PageContainer narrow>
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-semibold text-midnight-900 mb-3">Message Sent!</h1>
          <p className="text-steel-600 mb-6">
            Thanks for reaching out. We'll get back to you within 24-48 hours.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <div className="text-center py-5 md:py-6">
        <h1 className="text-2xl md:text-3xl font-bold text-midnight-900 mb-2">Get in Touch</h1>
        <p className="text-steel-600 max-w-xl mx-auto text-sm">
          Have a question, feedback, or just want to say hi? We'd love to hear from you.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-steel-200 p-5">
            {/* Reason Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-steel-700 mb-3">
                What can we help you with?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {contactReasons.map((reason) => (
                  <button
                    key={reason.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, reason: reason.id })}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      formData.reason === reason.id
                        ? 'border-sapphire-500 bg-sapphire-50'
                        : 'border-steel-200 hover:border-steel-300'
                    }`}
                  >
                    <span className="text-2xl">{reason.icon}</span>
                    <div className="mt-2 text-sm font-medium text-midnight-900">{reason.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Name & Email */}
            <div className="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-pearl-100 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-500"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-steel-700 mb-2">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-pearl-100 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-500"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-steel-700 mb-2">Subject</label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-4 py-3 bg-pearl-100 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-500"
                placeholder="Brief summary of your inquiry"
              />
            </div>

            {/* Message */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-steel-700 mb-2">Message</label>
              <textarea
                required
                rows={6}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-3 bg-pearl-100 border-0 rounded-xl focus:ring-2 focus:ring-sapphire-500 resize-none"
                placeholder="Tell us more about how we can help..."
              />
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-sapphire-500 text-white rounded-xl font-semibold hover:bg-sapphire-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Message'
              )}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-steel-200 p-5">
            <h3 className="font-semibold text-midnight-900 mb-4">Quick Links</h3>
            <div className="space-y-3">
              <Link
                to="/help"
                className="flex items-center gap-3 p-3 bg-pearl-100 rounded-xl hover:bg-steel-100 transition-colors"
              >
                <span className="text-xl">📚</span>
                <div>
                  <div className="font-medium text-midnight-900">Help Center</div>
                  <div className="text-sm text-steel-500">Find answers to common questions</div>
                </div>
              </Link>
              <Link
                to="/press"
                className="flex items-center gap-3 p-3 bg-pearl-100 rounded-xl hover:bg-steel-100 transition-colors"
              >
                <span className="text-xl">📰</span>
                <div>
                  <div className="font-medium text-midnight-900">Press Kit</div>
                  <div className="text-sm text-steel-500">Logos, images, and press info</div>
                </div>
              </Link>
              <Link
                to="/careers"
                className="flex items-center gap-3 p-3 bg-pearl-100 rounded-xl hover:bg-steel-100 transition-colors"
              >
                <span className="text-xl">💼</span>
                <div>
                  <div className="font-medium text-midnight-900">Careers</div>
                  <div className="text-sm text-steel-500">Join our growing team</div>
                </div>
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-steel-200 p-5">
            <h3 className="font-semibold text-midnight-900 mb-4">Direct Contact</h3>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-steel-500 mb-1">General Inquiries</div>
                <a href="mailto:hello@voyagepilot.app" className="text-steel-700 hover:text-sapphire-700 font-medium">
                  hello@voyagepilot.app
                </a>
              </div>
              <div>
                <div className="text-sm text-steel-500 mb-1">Support</div>
                <a href="mailto:support@voyagepilot.app" className="text-steel-700 hover:text-sapphire-700 font-medium">
                  support@voyagepilot.app
                </a>
              </div>
              <div>
                <div className="text-sm text-steel-500 mb-1">Press</div>
                <a href="mailto:press@voyagepilot.app" className="text-steel-700 hover:text-sapphire-700 font-medium">
                  press@voyagepilot.app
                </a>
              </div>
              <div>
                <div className="text-sm text-steel-500 mb-1">Partnerships</div>
                <a href="mailto:partners@voyagepilot.app" className="text-steel-700 hover:text-sapphire-700 font-medium">
                  partners@voyagepilot.app
                </a>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-steel-200 p-5">
            <h3 className="font-semibold text-midnight-900 mb-4">Our Office</h3>
            <p className="text-steel-600 mb-2">
              548 Market Street, Suite 12345<br />
              San Francisco, CA 94104
            </p>
            <p className="text-sm text-steel-500">
              We're a remote-first company, but our HQ is in SF.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-steel-200 p-5">
            <h3 className="font-semibold text-midnight-900 mb-4">Follow Us</h3>
            <div className="flex gap-3">
              {['Twitter', 'Instagram', 'TikTok', 'YouTube'].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-10 h-10 bg-steel-100 rounded-lg flex items-center justify-center text-steel-600 hover:bg-steel-100 hover:text-steel-700 transition-colors"
                >
                  <span className="text-sm font-medium">{social[0]}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  )
}
