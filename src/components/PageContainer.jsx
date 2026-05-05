/**
 * Single wrapper for page content: consistent max-width and padding.
 * Aligns with Navbar/Footer. Minimal vertical padding—pages control their own spacing.
 */
export default function PageContainer({ children, className = '', narrow = false }) {
  const maxWidth = narrow ? 'max-w-4xl' : 'max-w-screen-2xl'
  return (
    <div className={`${maxWidth} mx-auto px-4 sm:px-6 lg:px-12 py-5 sm:py-6 ${className}`.trim()}>
      {children}
    </div>
  )
}
