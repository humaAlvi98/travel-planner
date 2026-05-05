import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import RatingBadge from './RatingBadge'
import SourceBadge from './SourceBadge'

// Generate a consistent Unsplash image based on activity name and category
const getUnsplashImage = (name, category) => {
  // Create a search query from the activity name and category
  const query = encodeURIComponent(`${name} ${category || 'travel'}`.slice(0, 50))
  // Use a hash of the name to get consistent results
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const photoId = hash % 1000

  // Curated travel/destination photos from Unsplash
  const unsplashPhotos = [
    'photo-1507003211169-0a1dd7228f2d', // landmark
    'photo-1502602898657-3e91760cbb34', // paris
    'photo-1513635269975-59663e0ac1ad', // london
    'photo-1540959733332-eab4deabeeaf', // tokyo
    'photo-1552832230-c0197dd311b5', // rome
    'photo-1506973035872-a4ec16b8e8d9', // sydney
    'photo-1512453979798-5ea266f8880c', // dubai
    'photo-1517248135467-4c7edcad34c4', // restaurant
    'photo-1414235077428-338989a2e8c0', // food
    'photo-1504674900247-0877df9cc836', // cuisine
    'photo-1559339352-11d035aa65de', // cafe
    'photo-1555396273-367ea4eb4db5', // restaurant interior
    'photo-1506905925346-21bda4d32df4', // mountain
    'photo-1469474968028-56623f02e42e', // nature
    'photo-1501785888041-af3ef285b470', // landscape
    'photo-1476514525535-07fb3b4ae5f1', // travel
    'photo-1530789253388-582c481c54b0', // adventure
    'photo-1533105079780-92b9be482077', // beach
    'photo-1519681393784-d120267933ba', // scenic
    'photo-1441974231531-c6227db76b6e', // forest
  ]

  // Pick a photo based on category or hash
  let photoIndex = photoId % unsplashPhotos.length
  if (category) {
    const categoryLower = category.toLowerCase()
    if (categoryLower.includes('restaurant') || categoryLower.includes('food')) {
      photoIndex = 7 + (photoId % 5) // food photos
    } else if (categoryLower.includes('outdoor') || categoryLower.includes('nature')) {
      photoIndex = 12 + (photoId % 5) // nature photos
    } else if (categoryLower.includes('attraction') || categoryLower.includes('landmark')) {
      photoIndex = (photoId % 7) // landmark photos
    }
  }

  return `https://images.unsplash.com/${unsplashPhotos[photoIndex]}?w=400&h=300&fit=crop&auto=format`
}

export default function ActivityCard({ activity }) {
  const { id, name, description, rating, sources, image, category, priceLevel } = activity

  // Generate fallback image based on activity name
  const fallbackImage = useMemo(() => getUnsplashImage(name, category), [name, category])

  const [imgSrc, setImgSrc] = useState(image || fallbackImage)
  const [imgError, setImgError] = useState(false)

  const handleImageError = () => {
    if (!imgError) {
      setImgError(true)
      setImgSrc(fallbackImage)
    }
  }

  return (
    <Link
      to={`/activity/${id}`}
      className="bg-white rounded-xl shadow-sm border border-steel-200 overflow-hidden hover:shadow-md transition-shadow group"
    >
      <div className="relative h-48 overflow-hidden bg-steel-100">
        <img
          src={imgSrc}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
          loading="lazy"
        />
        <div className="absolute top-3 right-3">
          <RatingBadge rating={rating} />
        </div>
        {priceLevel && (
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-sm font-medium">
            {'$'.repeat(priceLevel)}
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-midnight-900 group-hover:text-sapphire-500 transition-colors line-clamp-1">
            {name}
          </h3>
        </div>

        <p className="text-sm text-steel-500 mb-3 line-clamp-2">
          {description}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xs text-steel-500 bg-steel-100 px-2 py-1 rounded">
            {category}
          </span>
          <div className="flex gap-1">
            {sources?.map((source) => (
              <SourceBadge key={source} source={source} />
            ))}
          </div>
        </div>
      </div>
    </Link>
  )
}
