const sourceConfig = {
  google: { label: 'G', color: 'bg-steel-100 text-sapphire-600', title: 'Google Places' },
  foursquare: { label: '4', color: 'bg-pink-100 text-pink-700', title: 'Foursquare' },
  opentripmap: { label: 'O', color: 'bg-green-100 text-green-700', title: 'OpenTripMap' },
  reddit: { label: 'R', color: 'bg-sapphire-100 text-sapphire-700', title: 'Reddit' },
  youtube: { label: 'Y', color: 'bg-red-100 text-red-700', title: 'YouTube' },
  tiktok: { label: 'T', color: 'bg-midnight-900 text-white', title: 'TikTok' },
  instagram: { label: 'I', color: 'bg-steel-100 text-purple-700', title: 'Instagram' },
}

export default function SourceBadge({ source }) {
  const config = sourceConfig[source.toLowerCase()] || { label: '?', color: 'bg-steel-100 text-steel-700', title: source }

  return (
    <span
      title={config.title}
      className={`${config.color} w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold`}
    >
      {config.label}
    </span>
  )
}
