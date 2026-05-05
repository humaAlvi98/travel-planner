import { Link } from 'react-router-dom'

const sections = [
  {
    id: 'information-collection',
    title: 'Information We Collect',
    content: `We collect information you provide directly to us, such as when you create an account, plan a trip, contribute content, or contact us for support.

**Account Information:** When you register, we collect your name, email address, and password. You may also provide a profile photo and bio.

**Trip Information:** When you create trips, we store your itineraries, saved activities, collaborator lists, and preferences.

**Usage Data:** We automatically collect information about how you interact with our service, including pages visited, features used, and search queries.

**Device Information:** We collect device identifiers, browser type, operating system, and IP address to provide and improve our services.

**Location Data:** With your permission, we may collect precise location data to provide location-based recommendations.`
  },
  {
    id: 'information-use',
    title: 'How We Use Your Information',
    content: `We use the information we collect to:

• Provide, maintain, and improve our services
• Personalize your experience with AI-powered recommendations
• Process transactions and send related information
• Send you technical notices, updates, and support messages
• Respond to your comments, questions, and requests
• Monitor and analyze trends, usage, and activities
• Detect, investigate, and prevent fraudulent transactions and abuse
• Communicate with you about products, services, and events`
  },
  {
    id: 'information-sharing',
    title: 'Sharing of Information',
    content: `We do not sell your personal information. We may share information as follows:

**With Trip Collaborators:** When you invite others to collaborate on a trip, they can see trip details and your contributions.

**With Service Providers:** We share information with vendors who help us provide our services (hosting, analytics, customer support).

**For Legal Reasons:** We may disclose information if required by law or if we believe disclosure is necessary to protect rights, safety, or property.

**Business Transfers:** If we are involved in a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.

**With Your Consent:** We may share information with your explicit consent.`
  },
  {
    id: 'data-retention',
    title: 'Data Retention',
    content: `We retain your information for as long as your account is active or as needed to provide services. You can request deletion of your account and associated data at any time.

After account deletion, we may retain certain information as required by law or for legitimate business purposes, such as fraud prevention.

Trip data shared with collaborators may remain visible to them even after you delete your account.`
  },
  {
    id: 'data-security',
    title: 'Security',
    content: `We take reasonable measures to protect your information from unauthorized access, alteration, disclosure, or destruction. These measures include:

• Encryption of data in transit and at rest
• Regular security assessments and audits
• Access controls and authentication requirements
• Employee training on data protection

However, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security of your data.`
  },
  {
    id: 'your-rights',
    title: 'Your Rights and Choices',
    content: `**Account Information:** You can update your account information at any time through your settings page.

**Communications:** You can opt out of promotional emails by clicking "unsubscribe" in any email or adjusting your notification preferences.

**Cookies:** Most browsers allow you to refuse cookies or alert you when cookies are being sent.

**Data Access and Portability:** You can request a copy of your data in a machine-readable format.

**Data Deletion:** You can request deletion of your account and personal data.

**California Residents:** You have additional rights under the CCPA, including the right to know what personal information we collect and how it's used.

**European Residents:** You have rights under GDPR including access, rectification, erasure, and data portability.`
  },
  {
    id: 'cookies',
    title: 'Cookies and Tracking',
    content: `We use cookies and similar technologies to:

• Keep you logged in
• Remember your preferences
• Understand how you use our service
• Show relevant content and features
• Analyze and improve our service

**Essential Cookies:** Required for basic functionality.

**Analytics Cookies:** Help us understand usage patterns.

**Preference Cookies:** Remember your settings and choices.

You can control cookies through your browser settings, though some features may not work properly without them.`
  },
  {
    id: 'children',
    title: "Children's Privacy",
    content: `VoyagePilot is not intended for children under 13. We do not knowingly collect personal information from children under 13.

If you are a parent or guardian and believe your child has provided us with personal information, please contact us so we can delete it.`
  },
  {
    id: 'international',
    title: 'International Data Transfers',
    content: `VoyagePilot is based in the United States. If you access our services from outside the US, your information may be transferred to and processed in the US or other countries.

We use appropriate safeguards for international transfers, including Standard Contractual Clauses approved by the European Commission.`
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    content: `We may update this Privacy Policy from time to time. We will notify you of significant changes by posting the new policy on this page and updating the "Last Updated" date.

Your continued use of VoyagePilot after changes take effect constitutes acceptance of the revised policy.`
  },
  {
    id: 'contact',
    title: 'Contact Us',
    content: `If you have questions about this Privacy Policy or our data practices, please contact us:

**Email:** privacy@voyagepilot.app
**Mail:** VoyagePilot
548 Market Street, Suite 12345
San Francisco, CA 94104

For data protection inquiries in the EU, you may also contact our Data Protection Officer at dpo@voyagepilot.app.`
  },
]

export default function Privacy() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Header */}
      <div className="py-12">
        <h1 className="font-display text-4xl font-semibold text-midnight-900 mb-4">Privacy Policy</h1>
        <p className="text-steel-600">
          Last updated: January 15, 2026
        </p>
      </div>

      {/* Introduction */}
      <div className="bg-white rounded-2xl border border-steel-200 p-8 mb-8">
        <p className="text-steel-600 leading-relaxed">
          At VoyagePilot, we take your privacy seriously. This Privacy Policy explains how we collect,
          use, disclose, and safeguard your information when you use our service. Please read this
          policy carefully. If you do not agree with the terms of this policy, please do not access
          the application.
        </p>
      </div>

      {/* Table of Contents */}
      <div className="bg-sapphire-50 rounded-2xl border border-sapphire-200 p-6 mb-8">
        <h2 className="font-semibold text-midnight-900 mb-4">Contents</h2>
        <nav className="grid sm:grid-cols-2 gap-2">
          {sections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="text-sapphire-700 hover:text-sapphire-900 hover:underline"
            >
              {index + 1}. {section.title}
            </a>
          ))}
        </nav>
      </div>

      {/* Content Sections */}
      <div className="space-y-8 mb-12">
        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            className="bg-white rounded-2xl border border-steel-200 p-8"
          >
            <h2 className="font-display text-xl font-semibold text-midnight-900 mb-4">
              {index + 1}. {section.title}
            </h2>
            <div className="text-steel-600 leading-relaxed whitespace-pre-line">
              {section.content}
            </div>
          </section>
        ))}
      </div>

      {/* Footer CTA */}
      <div className="bg-steel-100 rounded-2xl p-8 text-center mb-12">
        <h3 className="text-lg font-semibold text-midnight-900 mb-2">
          Questions about your privacy?
        </h3>
        <p className="text-steel-600 mb-4">
          We're here to help. Reach out to our privacy team.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/contact"
            className="px-6 py-2.5 bg-sapphire-500 text-white rounded-xl font-medium hover:bg-sapphire-600 transition-colors"
          >
            Contact Us
          </Link>
          <Link
            to="/help"
            className="px-6 py-2.5 bg-white text-steel-700 rounded-xl font-medium hover:bg-pearl-100 transition-colors border border-steel-200"
          >
            Help Center
          </Link>
        </div>
      </div>
    </div>
  )
}
