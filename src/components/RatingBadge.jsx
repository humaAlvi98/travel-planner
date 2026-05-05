export default function RatingBadge({ rating }) {
  const getColor = (rating) => {
    if (rating >= 4.5) return 'bg-green-500'
    if (rating >= 4) return 'bg-green-400'
    if (rating >= 3.5) return 'bg-yellow-400'
    if (rating >= 3) return 'bg-sapphire-400'
    return 'bg-red-400'
  }

  return (
    <div className={`${getColor(rating)} text-white px-2 py-1 rounded-lg flex items-center gap-1 text-sm font-medium`}>
      <span>★</span>
      <span>{rating?.toFixed(1) || 'N/A'}</span>
    </div>
  )
}
