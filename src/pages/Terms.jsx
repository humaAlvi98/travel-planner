import { Link } from 'react-router-dom'

const sections = [
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    content: `By accessing or using VoyagePilot ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access the Service.

These Terms apply to all visitors, users, and others who access or use the Service. By using the Service, you represent that you are at least 13 years of age and have the legal capacity to enter into these Terms.`
  },
  {
    id: 'accounts',
    title: 'User Accounts',
    content: `**Account Creation:** When you create an account, you must provide accurate and complete information. You are responsible for maintaining the confidentiality of your account credentials.

**Account Security:** You are responsible for all activities that occur under your account. Notify us immediately of any unauthorized use or security breach.

**Account Termination:** We reserve the right to suspend or terminate your account at any time for violation of these Terms or for any other reason at our sole discretion.

**Data Upon Termination:** Upon termination, you may lose access to your account and any content or data associated with it.`
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable Use',
    content: `You agree not to use the Service to:

• Violate any applicable laws or regulations
• Infringe upon the rights of others
• Upload or share harmful, offensive, or illegal content
• Impersonate any person or entity
• Collect personal information of others without consent
• Interfere with or disrupt the Service or servers
• Attempt to gain unauthorized access to any portion of the Service
• Use automated means to access the Service without permission
• Engage in any conduct that restricts others' use of the Service
• Transmit viruses, malware, or other malicious code
• Harass, abuse, or harm other users
• Post false, misleading, or deceptive content`
  },
  {
    id: 'user-content',
    title: 'User Content',
    content: `**Your Content:** You retain ownership of content you submit to VoyagePilot ("User Content"). By posting User Content, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, publish, and distribute that content in connection with the Service.

**Content Standards:** User Content must not violate any laws, infringe on intellectual property rights, or contain harmful, offensive, or misleading information.

**Content Removal:** We may remove any User Content that violates these Terms or that we deem inappropriate at our sole discretion.

**Community Contributions:** When you contribute tips, reviews, or recommendations, they may be shared with other users and become part of the VoyagePilot community knowledge base.

**No Obligation:** We have no obligation to store, maintain, or provide copies of your User Content.`
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    content: `**Our Content:** The Service and its original content (excluding User Content), features, and functionality are owned by VoyagePilot and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.

**Trademarks:** "VoyagePilot" and our logo are trademarks of VoyagePilot, Inc. You may not use our trademarks without prior written permission.

**License to Use Service:** We grant you a limited, non-exclusive, non-transferable license to access and use the Service for personal, non-commercial purposes.

**Restrictions:** You may not copy, modify, distribute, sell, or lease any part of our Service or included software, nor may you reverse engineer or attempt to extract the source code.`
  },
  {
    id: 'third-party',
    title: 'Third-Party Services',
    content: `**Third-Party Links:** The Service may contain links to third-party websites or services not owned or controlled by VoyagePilot.

**No Endorsement:** We do not endorse or assume responsibility for any third-party sites, content, or services.

**Third-Party Terms:** Your interactions with third-party services are governed by their own terms and policies.

**Travel Services:** VoyagePilot provides recommendations and planning tools. We are not a travel agency and do not book travel services directly. All bookings are made through third-party providers subject to their own terms.`
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers',
    content: `**"As Is" Service:** The Service is provided on an "as is" and "as available" basis without warranties of any kind, either express or implied.

**No Guarantees:** We do not guarantee that:
• The Service will be uninterrupted or error-free
• Results from using the Service will be accurate or reliable
• Any errors in the Service will be corrected
• The Service is free of viruses or harmful components

**Travel Information:** Travel recommendations, itineraries, and destination information are for informational purposes only. Conditions change frequently. Verify all information before traveling.

**User Discretion:** You are solely responsible for your travel decisions and safety. Always check official sources for travel advisories, visa requirements, and local conditions.`
  },
  {
    id: 'limitation-liability',
    title: 'Limitation of Liability',
    content: `**Maximum Liability:** To the fullest extent permitted by law, VoyagePilot shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues.

**Cap on Damages:** Our total liability for any claims arising from or relating to the Service shall not exceed the amount you paid us in the twelve (12) months prior to the claim.

**Exceptions:** Some jurisdictions do not allow the exclusion of certain warranties or limitation of liability, so these limitations may not apply to you.

**Essential Purpose:** These limitations apply even if any remedy fails its essential purpose.`
  },
  {
    id: 'indemnification',
    title: 'Indemnification',
    content: `You agree to defend, indemnify, and hold harmless VoyagePilot and its officers, directors, employees, and agents from any claims, damages, obligations, losses, liabilities, costs, or expenses arising from:

• Your use of the Service
• Your violation of these Terms
• Your violation of any third-party rights
• Your User Content
• Your travel activities or decisions based on Service recommendations`
  },
  {
    id: 'modifications',
    title: 'Modifications to Service',
    content: `**Changes to Service:** We reserve the right to modify, suspend, or discontinue the Service (or any part thereof) at any time with or without notice.

**No Liability:** We shall not be liable to you or any third party for any modification, suspension, or discontinuance of the Service.

**Feature Changes:** Specific features may be experimental and may be changed or removed without notice.`
  },
  {
    id: 'terms-changes',
    title: 'Changes to Terms',
    content: `**Updates:** We may revise these Terms at any time. Material changes will be notified via the Service or email.

**Continued Use:** Your continued use of the Service after changes become effective constitutes acceptance of the revised Terms.

**Review Regularly:** We encourage you to review these Terms periodically for updates.

**Effective Date:** Changes are effective immediately upon posting unless otherwise stated.`
  },
  {
    id: 'governing-law',
    title: 'Governing Law and Disputes',
    content: `**Governing Law:** These Terms shall be governed by the laws of the State of California, without regard to conflict of law principles.

**Dispute Resolution:** Any disputes arising from these Terms or the Service shall first be attempted to be resolved through informal negotiation.

**Arbitration:** If informal resolution fails, disputes shall be resolved through binding arbitration in San Francisco, California, in accordance with AAA rules.

**Class Action Waiver:** You agree to resolve disputes individually and waive any right to participate in class action lawsuits or class-wide arbitration.

**Exceptions:** Notwithstanding the above, either party may seek injunctive relief in court for intellectual property violations.`
  },
  {
    id: 'general',
    title: 'General Provisions',
    content: `**Entire Agreement:** These Terms constitute the entire agreement between you and VoyagePilot regarding the Service.

**Severability:** If any provision of these Terms is found unenforceable, the remaining provisions shall remain in effect.

**Waiver:** Our failure to enforce any right or provision shall not constitute a waiver of that right.

**Assignment:** You may not assign your rights under these Terms. We may assign our rights without restriction.

**No Agency:** Nothing in these Terms creates a partnership, joint venture, or agency relationship between you and VoyagePilot.

**Headings:** Section headings are for convenience only and have no legal effect.`
  },
  {
    id: 'contact',
    title: 'Contact Information',
    content: `For questions about these Terms of Service, please contact us:

**Email:** legal@voyagepilot.app
**Mail:** VoyagePilot
Attn: Legal Department
548 Market Street, Suite 12345
San Francisco, CA 94104`
  },
]

export default function Terms() {
  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12">
      {/* Header */}
      <div className="py-12">
        <h1 className="font-display text-4xl font-semibold text-midnight-900 mb-4">Terms of Service</h1>
        <p className="text-steel-600">
          Last updated: January 15, 2026
        </p>
      </div>

      {/* Introduction */}
      <div className="bg-white rounded-2xl border border-steel-200 p-8 mb-8">
        <p className="text-steel-600 leading-relaxed">
          Welcome to VoyagePilot! These Terms of Service govern your use of our website and
          services. Please read these terms carefully before using our platform. By using VoyagePilot,
          you agree to be bound by these terms.
        </p>
      </div>

      {/* Quick Summary */}
      <div className="bg-sapphire-50 rounded-2xl border border-sapphire-200 p-6 mb-8">
        <h2 className="font-semibold text-midnight-900 mb-3">Quick Summary</h2>
        <p className="text-steel-600 text-sm mb-4">
          While you should read the full terms, here are the key points:
        </p>
        <ul className="text-sm text-steel-600 space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-sapphire-500 mt-0.5">•</span>
            <span>You own your content, but grant us license to use it for the Service</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sapphire-500 mt-0.5">•</span>
            <span>Be respectful and don't misuse the platform</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sapphire-500 mt-0.5">•</span>
            <span>We provide travel planning tools, not travel booking services</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sapphire-500 mt-0.5">•</span>
            <span>Always verify travel information before your trip</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-sapphire-500 mt-0.5">•</span>
            <span>You're responsible for your travel decisions and safety</span>
          </li>
        </ul>
      </div>

      {/* Table of Contents */}
      <div className="bg-pearl-100 rounded-2xl border border-steel-200 p-6 mb-8">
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

      {/* Related Links */}
      <div className="bg-steel-100 rounded-2xl p-8 mb-12">
        <h3 className="text-lg font-semibold text-midnight-900 mb-4 text-center">
          Related Policies
        </h3>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/privacy"
            className="px-6 py-2.5 bg-white text-steel-700 rounded-xl font-medium hover:bg-pearl-100 transition-colors border border-steel-200"
          >
            Privacy Policy
          </Link>
          <Link
            to="/help"
            className="px-6 py-2.5 bg-white text-steel-700 rounded-xl font-medium hover:bg-pearl-100 transition-colors border border-steel-200"
          >
            Help Center
          </Link>
          <Link
            to="/contact"
            className="px-6 py-2.5 bg-sapphire-500 text-white rounded-xl font-medium hover:bg-sapphire-600 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}
