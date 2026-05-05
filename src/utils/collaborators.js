export function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getRoleColor(role) {
  switch (role) {
    case 'owner': return 'bg-steel-100 text-purple-700'
    case 'editor': return 'bg-sapphire-50 text-sapphire-700'
    case 'viewer': return 'bg-steel-100 text-steel-700'
    default: return 'bg-steel-100 text-steel-700'
  }
}

const AVATAR_COLORS = ['bg-sapphire-500', 'bg-green-500', 'bg-midnight-700', 'bg-pink-500', 'bg-indigo-500']
const AVATAR_COLORS_MUTED = ['bg-steel-500', 'bg-steel-600', 'bg-midnight-600', 'bg-steel-500', 'bg-steel-600']

export function getAvatarColor(role, index) {
  if (role === 'owner') return 'bg-purple-500'
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

export function getAvatarColorMuted(role, index) {
  if (role === 'owner') return 'bg-steel-700'
  return AVATAR_COLORS_MUTED[index % AVATAR_COLORS_MUTED.length]
}
