import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { citiesService, activityService } from '../services/api'

const vibeConfig = {
  adventure: { label: 'Adventure', icon: '🧗', color: 'bg-sapphire-100 text-sapphire-700' },
  art: { label: 'Art & Creative', icon: '🎨', color: 'bg-steel-100 text-midnight-700' },
  foodie: { label: 'Foodie', icon: '🍽️', color: 'bg-sapphire-100 text-sapphire-700' },
  chill: { label: 'Chill & Relax', icon: '🧘', color: 'bg-steel-100 text-sapphire-600' },
  nightlife: { label: 'Nightlife', icon: '🌙', color: 'bg-midnight-100 text-midnight-700' },
  romantic: { label: 'Romantic', icon: '💕', color: 'bg-pearl-300 text-midnight-700' },
  family: { label: 'Family', icon: '👨‍👩‍👧', color: 'bg-pearl-200 text-steel-700' },
  culture: { label: 'Culture & History', icon: '🏛️', color: 'bg-steel-100 text-sapphire-700' },
  unique: { label: 'Unique & Quirky', icon: '💎', color: 'bg-sapphire-50 text-sapphire-700' },
}

// High-quality curated Unsplash photos by category
const categoryImages = {
  attractions: [
    'photo-1502602898657-3e91760cbb34', // Eiffel Tower
    'photo-1513635269975-59663e0ac1ad', // London
    'photo-1540959733332-eab4deabeeaf', // Tokyo tower
    'photo-1552832230-c0197dd311b5', // Rome
    'photo-1506973035872-a4ec16b8e8d9', // Sydney
    'photo-1512453979798-5ea266f8880c', // Dubai
    'photo-1555881400-74d7acaacd8b', // Santorini
    'photo-1568402102990-bc541580b59f', // Morocco
  ],
  restaurants: [
    'photo-1517248135467-4c7edcad34c4', // Fine dining
    'photo-1414235077428-338989a2e8c0', // Gourmet food
    'photo-1504674900247-0877df9cc836', // Cuisine
    'photo-1559339352-11d035aa65de', // Elegant cafe
    'photo-1555396273-367ea4eb4db5', // Restaurant interior
    'photo-1600891964092-4316c288032e', // Upscale dining
    'photo-1550966871-3ed3cdb5ed0c', // Wine dinner
    'photo-1466978913421-dad2ebd01d17', // Rooftop restaurant
  ],
  outdoors: [
    'photo-1506905925346-21bda4d32df4', // Mountains
    'photo-1469474968028-56623f02e42e', // Nature valley
    'photo-1501785888041-af3ef285b470', // Lake landscape
    'photo-1476514525535-07fb3b4ae5f1', // Travel scenic
    'photo-1530789253388-582c481c54b0', // Adventure
    'photo-1533105079780-92b9be482077', // Beach
    'photo-1441974231531-c6227db76b6e', // Forest
    'photo-1507525428034-b723cf961d3e', // Paradise beach
  ],
  culture: [
    'photo-1533929736458-ca588d08c8be', // Museum
    'photo-1569317002804-ab77bcf1bce4', // Art gallery
    'photo-1596484552834-6a58f850e0a1', // Theatre
    'photo-1582555172866-f73bb12a2ab3', // Cultural site
    'photo-1544928147-79a2dbc1f389', // Traditional
    'photo-1578662996442-48f60103fc96', // Heritage
    'photo-1570698473651-b2de99bae12f', // Street art
    'photo-1558618666-fcd25c85cd64', // Festival
  ],
  nightlife: [
    'photo-1566417713940-fe7c737a9ef2', // Night city
    'photo-1470229722913-7c0e2dbbafd3', // Concert
    'photo-1516450360452-9312f5e86fc7', // Club
    'photo-1571204829887-3b8d69e4094d', // Cocktail bar
    'photo-1572116469696-31de0f17cc34', // Neon lights
    'photo-1545128485-c400e7702796', // Rooftop bar
    'photo-1519671482749-fd09be7ccebf', // Party
    'photo-1574391884720-bbc3740c59d1', // Jazz club
  ],
}

// Get a consistent high-quality image for an activity
const getActivityImage = (name, category, city) => {
  const images = categoryImages[category] || categoryImages.attractions
  // Create a hash from name + city for consistency
  const hash = (name + city).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const photoId = images[hash % images.length]
  return `https://images.unsplash.com/${photoId}?w=800&h=600&fit=crop&auto=format&q=80`
}

// Seasonal events and monthly highlights by city
const citySeasons = {
  'Prague': {
    bestMonths: [4, 5, 9, 10],
    events: [
      { month: 12, name: 'Christmas Markets', icon: '🎄', desc: 'Old Town Square transforms into a magical winter wonderland with traditional stalls, mulled wine, and Czech treats', highlight: true },
      { month: 12, name: 'New Year Celebrations', icon: '🎆', desc: 'Spectacular fireworks over Prague Castle and the Vltava River' },
      { month: 3, name: 'Prague Spring Festival', icon: '🎵', desc: 'World-renowned classical music festival', highlight: true },
      { month: 5, name: 'Prague Spring Festival', icon: '🎵', desc: 'Classical music performances in historic venues' },
      { month: 6, name: 'United Islands Festival', icon: '🎸', desc: 'Free world music festival on Vltava islands' },
      { month: 8, name: 'Letní Letná', icon: '🎪', desc: 'International circus and theater festival' },
      { month: 10, name: 'Signal Festival', icon: '💡', desc: 'Light art installations across the city', highlight: true },
      { month: 4, name: 'Easter Markets', icon: '🐣', desc: 'Traditional Easter markets with painted eggs and crafts' },
    ],
    monthlyGuide: {
      1: { weather: 'Cold & snowy', temp: '-2°C to 2°C', crowd: 'Low', price: '$', note: 'Post-holiday quiet, great for budget travelers' },
      2: { weather: 'Cold', temp: '-1°C to 4°C', crowd: 'Low', price: '$', note: 'Winter deals, fewer tourists at attractions' },
      3: { weather: 'Cool', temp: '2°C to 10°C', crowd: 'Medium', price: '$$', note: 'Spring beginning, Easter markets late month' },
      4: { weather: 'Mild', temp: '5°C to 15°C', crowd: 'Medium', price: '$$', note: 'Beautiful spring blooms, comfortable sightseeing', recommended: true },
      5: { weather: 'Pleasant', temp: '10°C to 20°C', crowd: 'High', price: '$$$', note: 'Perfect weather, Prague Spring Festival', recommended: true },
      6: { weather: 'Warm', temp: '13°C to 23°C', crowd: 'High', price: '$$$', note: 'Long days, outdoor dining, music festivals' },
      7: { weather: 'Hot', temp: '15°C to 26°C', crowd: 'Very High', price: '$$$', note: 'Peak summer, very crowded, book ahead' },
      8: { weather: 'Hot', temp: '15°C to 26°C', crowd: 'Very High', price: '$$$', note: 'Summer festivals, outdoor events' },
      9: { weather: 'Pleasant', temp: '11°C to 20°C', crowd: 'Medium', price: '$$', note: 'Ideal weather, crowds thinning', recommended: true },
      10: { weather: 'Cool', temp: '6°C to 14°C', crowd: 'Medium', price: '$$', note: 'Fall colors, Signal Festival', recommended: true },
      11: { weather: 'Cold', temp: '2°C to 7°C', crowd: 'Low', price: '$', note: 'Quiet before Christmas rush' },
      12: { weather: 'Cold & festive', temp: '-1°C to 4°C', crowd: 'High', price: '$$', note: 'Magical Christmas markets!', highlight: true },
    }
  },
  'Tokyo': {
    bestMonths: [3, 4, 10, 11],
    events: [
      { month: 3, name: 'Cherry Blossom Season', icon: '🌸', desc: 'Sakura blooms across the city, hanami parties in parks', highlight: true },
      { month: 4, name: 'Cherry Blossom Peak', icon: '🌸', desc: 'Peak bloom at Ueno Park, Meguro River, Shinjuku Gyoen', highlight: true },
      { month: 7, name: 'Sumida River Fireworks', icon: '🎆', desc: 'Massive fireworks festival with millions of spectators' },
      { month: 8, name: 'Obon Festival', icon: '🏮', desc: 'Traditional lantern festivals and Bon Odori dancing' },
      { month: 11, name: 'Fall Foliage', icon: '🍁', desc: 'Stunning autumn colors at temples and gardens', highlight: true },
      { month: 12, name: 'Winter Illuminations', icon: '✨', desc: 'Spectacular light displays across the city' },
      { month: 1, name: 'New Year (Shogatsu)', icon: '⛩️', desc: 'Temple visits, traditional foods, first sunrise' },
    ],
    monthlyGuide: {
      1: { weather: 'Cold & dry', temp: '2°C to 10°C', crowd: 'Low', price: '$$', note: 'New Year traditions, winter sales' },
      2: { weather: 'Cold', temp: '3°C to 11°C', crowd: 'Low', price: '$$', note: 'Plum blossoms begin, fewer tourists' },
      3: { weather: 'Mild', temp: '6°C to 14°C', crowd: 'Very High', price: '$$$', note: 'Cherry blossom season begins!', recommended: true },
      4: { weather: 'Pleasant', temp: '11°C to 19°C', crowd: 'Very High', price: '$$$', note: 'Peak sakura, book months ahead', recommended: true },
      5: { weather: 'Warm', temp: '15°C to 23°C', crowd: 'Medium', price: '$$', note: 'Golden Week crowds early May' },
      6: { weather: 'Rainy', temp: '19°C to 25°C', crowd: 'Low', price: '$', note: 'Rainy season (tsuyu), hydrangeas bloom' },
      7: { weather: 'Hot & humid', temp: '23°C to 30°C', crowd: 'Medium', price: '$$', note: 'Summer festivals, very humid' },
      8: { weather: 'Hot & humid', temp: '24°C to 31°C', crowd: 'High', price: '$$', note: 'Obon holidays, fireworks festivals' },
      9: { weather: 'Warm', temp: '20°C to 27°C', crowd: 'Medium', price: '$$', note: 'Typhoon season, but crowds lower' },
      10: { weather: 'Pleasant', temp: '14°C to 22°C', crowd: 'Medium', price: '$$', note: 'Perfect weather, fall colors begin', recommended: true },
      11: { weather: 'Cool', temp: '9°C to 17°C', crowd: 'High', price: '$$', note: 'Peak autumn foliage', recommended: true },
      12: { weather: 'Cold', temp: '4°C to 12°C', crowd: 'Medium', price: '$$', note: 'Illuminations, New Year prep', highlight: true },
    }
  },
  'Paris': {
    bestMonths: [4, 5, 6, 9, 10],
    events: [
      { month: 7, name: 'Bastille Day', icon: '🇫🇷', desc: 'Military parade, fireworks at Eiffel Tower', highlight: true },
      { month: 6, name: 'Fête de la Musique', icon: '🎵', desc: 'Free music performances throughout the city' },
      { month: 9, name: 'Jazz à la Villette', icon: '🎷', desc: 'Major jazz festival' },
      { month: 10, name: 'Nuit Blanche', icon: '🌙', desc: 'All-night contemporary art event', highlight: true },
      { month: 12, name: 'Christmas Markets', icon: '🎄', desc: 'Festive markets along Champs-Élysées and Tuileries' },
      { month: 2, name: 'Paris Fashion Week', icon: '👗', desc: 'World-famous fashion shows' },
    ],
    monthlyGuide: {
      1: { weather: 'Cold & gray', temp: '3°C to 7°C', crowd: 'Low', price: '$', note: 'Winter sales, museum time' },
      2: { weather: 'Cold', temp: '3°C to 9°C', crowd: 'Low', price: '$', note: 'Fashion week, Valentine\'s Day romance' },
      3: { weather: 'Cool', temp: '6°C to 13°C', crowd: 'Medium', price: '$$', note: 'Spring arriving, longer days' },
      4: { weather: 'Mild', temp: '8°C to 16°C', crowd: 'High', price: '$$', note: 'Beautiful spring, Easter holidays', recommended: true },
      5: { weather: 'Pleasant', temp: '12°C to 20°C', crowd: 'High', price: '$$$', note: 'Perfect weather, gardens blooming', recommended: true },
      6: { weather: 'Warm', temp: '15°C to 24°C', crowd: 'High', price: '$$$', note: 'Long days, outdoor cafes, Fête de la Musique', recommended: true },
      7: { weather: 'Hot', temp: '17°C to 26°C', crowd: 'Very High', price: '$$$', note: 'Bastille Day, many Parisians away' },
      8: { weather: 'Hot', temp: '17°C to 26°C', crowd: 'High', price: '$$', note: 'Locals on holiday, some closures' },
      9: { weather: 'Pleasant', temp: '14°C to 22°C', crowd: 'Medium', price: '$$', note: 'Perfect weather, city comes alive', recommended: true },
      10: { weather: 'Cool', temp: '10°C to 16°C', crowd: 'Medium', price: '$$', note: 'Fall colors, Nuit Blanche', recommended: true },
      11: { weather: 'Cold', temp: '6°C to 11°C', crowd: 'Low', price: '$', note: 'Quiet, cozy café season' },
      12: { weather: 'Cold', temp: '4°C to 8°C', crowd: 'High', price: '$$', note: 'Christmas magic, ice skating', highlight: true },
    }
  },
  'Barcelona': {
    bestMonths: [5, 6, 9, 10],
    events: [
      { month: 6, name: 'Sant Joan Festival', icon: '🔥', desc: 'Midsummer beach bonfires and fireworks', highlight: true },
      { month: 8, name: 'Gràcia Festival', icon: '🎪', desc: 'Decorated streets, music, and parties' },
      { month: 9, name: 'La Mercè', icon: '🎭', desc: 'City\'s biggest festival with giants, castellers, fireworks', highlight: true },
      { month: 4, name: 'Sant Jordi', icon: '🌹', desc: 'Day of books and roses, romantic tradition' },
      { month: 2, name: 'Carnival', icon: '🎭', desc: 'Parades and parties before Lent' },
    ],
    monthlyGuide: {
      1: { weather: 'Mild', temp: '6°C to 14°C', crowd: 'Low', price: '$', note: 'Quiet, good for museums' },
      2: { weather: 'Mild', temp: '7°C to 15°C', crowd: 'Low', price: '$', note: 'Carnival celebrations' },
      3: { weather: 'Warm', temp: '9°C to 17°C', crowd: 'Medium', price: '$$', note: 'Spring arriving, pleasant walks' },
      4: { weather: 'Pleasant', temp: '12°C to 20°C', crowd: 'High', price: '$$', note: 'Sant Jordi, Easter, beautiful weather' },
      5: { weather: 'Warm', temp: '15°C to 23°C', crowd: 'High', price: '$$$', note: 'Beach season starts, perfect weather', recommended: true },
      6: { weather: 'Hot', temp: '19°C to 27°C', crowd: 'Very High', price: '$$$', note: 'Sant Joan, beach time, long days', recommended: true },
      7: { weather: 'Hot', temp: '22°C to 30°C', crowd: 'Very High', price: '$$$', note: 'Peak beach season, very crowded' },
      8: { weather: 'Hot', temp: '22°C to 30°C', crowd: 'Very High', price: '$$$', note: 'Gràcia Festival, locals on holiday' },
      9: { weather: 'Warm', temp: '19°C to 27°C', crowd: 'High', price: '$$', note: 'La Mercè, still beach weather', recommended: true },
      10: { weather: 'Pleasant', temp: '15°C to 23°C', crowd: 'Medium', price: '$$', note: 'Ideal weather, fewer crowds', recommended: true },
      11: { weather: 'Mild', temp: '10°C to 17°C', crowd: 'Low', price: '$', note: 'Quiet, local atmosphere' },
      12: { weather: 'Mild', temp: '7°C to 14°C', crowd: 'Medium', price: '$$', note: 'Christmas lights, mild winter' },
    }
  },
  'New York': {
    bestMonths: [4, 5, 9, 10],
    events: [
      { month: 11, name: 'Thanksgiving Parade', icon: '🦃', desc: 'Macy\'s iconic parade with giant balloons', highlight: true },
      { month: 12, name: 'Holiday Season', icon: '🎄', desc: 'Rockefeller tree, window displays, ice skating', highlight: true },
      { month: 1, name: 'New Year\'s Eve', icon: '🎆', desc: 'Times Square ball drop, world-famous celebration' },
      { month: 4, name: 'Cherry Blossoms', icon: '🌸', desc: 'Central Park and Brooklyn Botanic Garden in bloom' },
      { month: 6, name: 'Pride March', icon: '🏳️‍🌈', desc: 'Massive LGBTQ+ celebration', highlight: true },
      { month: 9, name: 'US Open', icon: '🎾', desc: 'Grand Slam tennis tournament' },
    ],
    monthlyGuide: {
      1: { weather: 'Cold', temp: '-3°C to 4°C', crowd: 'Low', price: '$', note: 'Post-holiday deals, Broadway time' },
      2: { weather: 'Cold', temp: '-2°C to 5°C', crowd: 'Low', price: '$', note: 'Fashion Week, Valentine\'s Day' },
      3: { weather: 'Cool', temp: '2°C to 10°C', crowd: 'Medium', price: '$$', note: 'St. Patrick\'s Day parade' },
      4: { weather: 'Mild', temp: '7°C to 17°C', crowd: 'High', price: '$$', note: 'Cherry blossoms, spring in Central Park', recommended: true },
      5: { weather: 'Pleasant', temp: '13°C to 22°C', crowd: 'High', price: '$$$', note: 'Perfect weather, outdoor activities', recommended: true },
      6: { weather: 'Warm', temp: '18°C to 27°C', crowd: 'High', price: '$$$', note: 'Pride, summer starts, long days' },
      7: { weather: 'Hot', temp: '21°C to 30°C', crowd: 'High', price: '$$', note: 'Hot & humid, free outdoor events' },
      8: { weather: 'Hot', temp: '20°C to 29°C', crowd: 'Medium', price: '$$', note: 'Many locals away, US Open ends month' },
      9: { weather: 'Pleasant', temp: '16°C to 25°C', crowd: 'Medium', price: '$$', note: 'Fashion Week, perfect weather', recommended: true },
      10: { weather: 'Cool', temp: '10°C to 18°C', crowd: 'High', price: '$$', note: 'Fall foliage, Halloween events', recommended: true },
      11: { weather: 'Cold', temp: '5°C to 12°C', crowd: 'High', price: '$$$', note: 'Thanksgiving, holiday season starts', highlight: true },
      12: { weather: 'Cold', temp: '0°C to 7°C', crowd: 'Very High', price: '$$$', note: 'Magical holiday season!', highlight: true },
    }
  },
  'Bali': {
    bestMonths: [4, 5, 6, 9, 10],
    events: [
      { month: 3, name: 'Nyepi (Day of Silence)', icon: '🕯️', desc: 'Unique Hindu holiday - entire island shuts down', highlight: true },
      { month: 4, name: 'Bali Spirit Festival', icon: '🧘', desc: 'Yoga, dance, and music festival in Ubud' },
      { month: 7, name: 'Bali Arts Festival', icon: '🎭', desc: 'Month-long celebration of Balinese culture' },
      { month: 10, name: 'Ubud Writers Festival', icon: '📚', desc: 'International literary festival' },
    ],
    monthlyGuide: {
      1: { weather: 'Rainy', temp: '24°C to 30°C', crowd: 'Medium', price: '$$', note: 'Wet season, afternoon showers' },
      2: { weather: 'Rainy', temp: '24°C to 30°C', crowd: 'Low', price: '$', note: 'Wettest month, great deals' },
      3: { weather: 'Rainy', temp: '24°C to 30°C', crowd: 'Low', price: '$', note: 'Nyepi - unique experience' },
      4: { weather: 'Transitional', temp: '24°C to 31°C', crowd: 'Medium', price: '$$', note: 'Dry season starting, Spirit Festival', recommended: true },
      5: { weather: 'Dry', temp: '24°C to 31°C', crowd: 'Medium', price: '$$', note: 'Excellent weather, green landscapes', recommended: true },
      6: { weather: 'Dry', temp: '23°C to 30°C', crowd: 'High', price: '$$$', note: 'Peak season begins, book ahead', recommended: true },
      7: { weather: 'Dry', temp: '23°C to 29°C', crowd: 'Very High', price: '$$$', note: 'Arts Festival, peak tourist season' },
      8: { weather: 'Dry', temp: '23°C to 29°C', crowd: 'Very High', price: '$$$', note: 'Busiest month, perfect weather' },
      9: { weather: 'Dry', temp: '24°C to 30°C', crowd: 'High', price: '$$', note: 'Still dry, crowds thinning', recommended: true },
      10: { weather: 'Transitional', temp: '24°C to 31°C', crowd: 'Medium', price: '$$', note: 'Shoulder season, great value', recommended: true },
      11: { weather: 'Rainy', temp: '24°C to 31°C', crowd: 'Medium', price: '$$', note: 'Wet season starting, afternoon rains' },
      12: { weather: 'Rainy', temp: '24°C to 30°C', crowd: 'High', price: '$$$', note: 'Holiday crowds despite rain' },
    }
  },
}

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const monthNamesFull = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Areas/neighborhoods by city
const cityAreas = {
  'Bali': [
    { name: 'Ubud', vibe: 'Culture & Nature', desc: 'Rice terraces, temples, yoga retreats, art galleries', icon: '🌿' },
    { name: 'Seminyak', vibe: 'Trendy & Upscale', desc: 'Beach clubs, boutique shopping, fine dining', icon: '✨' },
    { name: 'Canggu', vibe: 'Surf & Digital Nomads', desc: 'Surf breaks, coworking cafes, laid-back vibes', icon: '🏄' },
    { name: 'Kuta', vibe: 'Budget & Nightlife', desc: 'Budget stays, bars, close to airport', icon: '🌙' },
    { name: 'Uluwatu', vibe: 'Cliffs & Luxury', desc: 'Dramatic cliffs, luxury resorts, famous temple', icon: '🏖️' },
    { name: 'Nusa Dua', vibe: 'Resort & Family', desc: 'All-inclusive resorts, calm beaches, golf', icon: '🏨' },
  ],
  'Tokyo': [
    { name: 'Shibuya', vibe: 'Youth & Fashion', desc: 'Famous crossing, shopping, nightlife', icon: '🛍️' },
    { name: 'Shinjuku', vibe: 'Entertainment Hub', desc: 'Skyscrapers, nightlife, Golden Gai bars', icon: '🌃' },
    { name: 'Harajuku', vibe: 'Street Fashion', desc: 'Takeshita Street, quirky fashion, crepes', icon: '🎀' },
    { name: 'Asakusa', vibe: 'Traditional', desc: 'Senso-ji Temple, old Tokyo charm, markets', icon: '⛩️' },
    { name: 'Ginza', vibe: 'Luxury Shopping', desc: 'High-end boutiques, galleries, sushi', icon: '💎' },
    { name: 'Akihabara', vibe: 'Anime & Tech', desc: 'Electronics, anime shops, maid cafes', icon: '🎮' },
  ],
  'Paris': [
    { name: 'Le Marais', vibe: 'Trendy & Historic', desc: 'Medieval streets, boutiques, Jewish quarter', icon: '🏛️' },
    { name: 'Montmartre', vibe: 'Artistic & Bohemian', desc: 'Sacré-Cœur, artists, vineyard, cafes', icon: '🎨' },
    { name: 'Saint-Germain', vibe: 'Literary & Chic', desc: 'Cafes, bookshops, Luxembourg Gardens', icon: '📚' },
    { name: 'Latin Quarter', vibe: 'Student & Lively', desc: 'Sorbonne, budget eats, jazz clubs', icon: '🎷' },
    { name: 'Champs-Élysées', vibe: 'Grand & Touristy', desc: 'Arc de Triomphe, luxury shops, cinemas', icon: '🗼' },
    { name: 'Belleville', vibe: 'Multicultural', desc: 'Street art, diverse food, local scene', icon: '🌍' },
  ],
  'New York': [
    { name: 'Manhattan', vibe: 'Iconic & Busy', desc: 'Times Square, Central Park, museums', icon: '🏙️' },
    { name: 'Brooklyn', vibe: 'Hip & Creative', desc: 'Williamsburg, DUMBO, street art, brunch', icon: '🎨' },
    { name: 'SoHo', vibe: 'Shopping & Art', desc: 'Cast-iron buildings, galleries, boutiques', icon: '🛍️' },
    { name: 'Harlem', vibe: 'Cultural Heritage', desc: 'Jazz clubs, soul food, Apollo Theater', icon: '🎺' },
    { name: 'West Village', vibe: 'Charming & Quiet', desc: 'Tree-lined streets, comedy clubs, cafes', icon: '🌳' },
    { name: 'Chinatown', vibe: 'Authentic & Cheap', desc: 'Dim sum, markets, no-frills dining', icon: '🥟' },
  ],
  'Barcelona': [
    { name: 'Gothic Quarter', vibe: 'Historic & Central', desc: 'Medieval streets, cathedral, tapas bars', icon: '🏰' },
    { name: 'El Born', vibe: 'Trendy & Artsy', desc: 'Boutiques, Picasso Museum, cocktail bars', icon: '🍸' },
    { name: 'Barceloneta', vibe: 'Beach & Seafood', desc: 'City beach, seafood restaurants, boardwalk', icon: '🏖️' },
    { name: 'Gràcia', vibe: 'Local & Bohemian', desc: 'Plazas, indie shops, Park Güell nearby', icon: '🎪' },
    { name: 'Eixample', vibe: 'Modernist', desc: 'Gaudí buildings, grid streets, upscale dining', icon: '🏛️' },
    { name: 'Raval', vibe: 'Edgy & Diverse', desc: 'MACBA, multicultural food, nightlife', icon: '🌙' },
  ],
}

// Custom marker
const cityMarker = L.divIcon({
  className: 'custom-marker',
  html: `<div style="
    width: 32px;
    height: 32px;
    background: #1E5FCC;
    border: 4px solid white;
    border-radius: 50%;
    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

export default function City() {
  const { cityName } = useParams()
  const navigate = useNavigate()
  const decodedCity = decodeURIComponent(cityName)
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1) // 1-12

  // Fetch city details
  const { data: cityData, isLoading: cityLoading } = useQuery({
    queryKey: ['city', decodedCity],
    queryFn: () => citiesService.getCity(decodedCity),
  })

  // Fetch activities for the city
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['activities', decodedCity, activeCategory === 'all' ? null : activeCategory],
    queryFn: () => activityService.search(decodedCity, activeCategory === 'all' ? null : activeCategory),
  })

  const handlePlanTrip = () => {
    navigate(`/explore?city=${encodeURIComponent(decodedCity)}`)
  }

  if (cityLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sapphire-500"></div>
      </div>
    )
  }

  const cityVibes = cityData?.vibes || []

  return (
    <div className="max-w-screen-2xl mx-auto px-6 lg:px-12 pt-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="text-steel-400 hover:text-steel-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="font-display text-3xl font-semibold text-midnight-900">{decodedCity}</h1>
            <p className="text-steel-500">{cityData?.country} • {cityData?.region}</p>
          </div>
        </div>
        <button
          onClick={handlePlanTrip}
          className="btn-primary"
        >
          Plan a Trip
        </button>
      </div>

      {/* Map + City Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Map */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-steel-200 overflow-hidden" style={{ height: '300px' }}>
          {cityData?.latitude && cityData?.longitude ? (
            <MapContainer
              center={[cityData.latitude, cityData.longitude]}
              zoom={12}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[cityData.latitude, cityData.longitude]} icon={cityMarker}>
                <Popup>{decodedCity}</Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="h-full flex items-center justify-center bg-steel-100 text-steel-400">
              Map not available
            </div>
          )}
        </div>

        {/* City Vibe Card */}
        <div className="bg-white rounded-xl border border-secondary-200 p-5 flex flex-col">
          <h3 className="font-semibold text-secondary-900 mb-4">Know Before You Go</h3>

          {/* Perfect For */}
          {cityVibes.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-medium text-secondary-500 uppercase tracking-wide mb-2">Perfect for</p>
              <div className="flex flex-wrap gap-1.5">
                {cityVibes.slice(0, 4).map((vibe) => {
                  const config = vibeConfig[vibe] || { label: vibe }
                  return (
                    <span
                      key={vibe}
                      className="px-2.5 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium"
                    >
                      {config.label}
                    </span>
                  )
                })}
              </div>
            </div>
          )}

          {/* Not Ideal For */}
          {(() => {
            const allVibes = ['adventure', 'chill', 'nightlife', 'romantic', 'family', 'culture', 'foodie']
            const notIdealFor = allVibes.filter(v => !cityVibes.includes(v)).slice(0, 2)
            const notIdealLabels = {
              adventure: 'Extreme sports',
              chill: 'Beach relaxation',
              nightlife: 'Clubbing scene',
              romantic: 'Honeymoons',
              family: 'Kids activities',
              culture: 'Museums',
              foodie: 'Fine dining',
            }
            if (notIdealFor.length === 0) return null
            return (
              <div className="mb-4">
                <p className="text-xs font-medium text-secondary-500 uppercase tracking-wide mb-2">Not ideal for</p>
                <div className="flex flex-wrap gap-1.5">
                  {notIdealFor.map((vibe) => (
                    <span
                      key={vibe}
                      className="px-2.5 py-1 bg-secondary-100 text-secondary-500 rounded-full text-xs font-medium"
                    >
                      {notIdealLabels[vibe] || vibe}
                    </span>
                  ))}
                </div>
              </div>
            )
          })()}

          {/* Quick Facts */}
          <div className="mt-auto pt-4 border-t border-secondary-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-secondary-400">Budget</span>
              <span className="text-sm font-medium text-secondary-700">
                {(() => {
                  const level = cityData?.budgetLevel?.toLowerCase() || 'moderate'
                  if (level.includes('budget') || level.includes('cheap')) return '$'
                  if (level.includes('moderate') || level.includes('mid')) return '$$'
                  if (level.includes('expensive') || level.includes('high')) return '$$$'
                  if (level.includes('luxury') || level.includes('ultra')) return '$$$$'
                  return '$$'
                })()}
                <span className="text-secondary-300">
                  {(() => {
                    const level = cityData?.budgetLevel?.toLowerCase() || 'moderate'
                    if (level.includes('budget') || level.includes('cheap')) return '$$$'
                    if (level.includes('moderate') || level.includes('mid')) return '$$'
                    if (level.includes('expensive') || level.includes('high')) return '$'
                    if (level.includes('luxury') || level.includes('ultra')) return ''
                    return '$$'
                  })()}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-secondary-400">Language</span>
              <span className="text-sm font-medium text-secondary-700">{cityData?.language || 'Local'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-secondary-400">Best Time</span>
              <span className="text-sm font-medium text-secondary-700">{cityData?.bestTime || 'Year-round'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* When to Visit Section */}
      {citySeasons[decodedCity] && (
        <div className="mb-8">
          <h2 className="font-display text-xl font-semibold text-midnight-900 mb-4">When to Visit</h2>

          <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
            {/* Month Selector */}
            <div className="p-4 border-b border-steel-100 overflow-x-auto">
              <div className="flex gap-1 min-w-max">
                {monthNames.map((month, idx) => {
                  const monthNum = idx + 1
                  const monthData = citySeasons[decodedCity]?.monthlyGuide[monthNum]
                  const isSelected = selectedMonth === monthNum
                  const isRecommended = monthData?.recommended
                  const isHighlight = monthData?.highlight

                  return (
                    <button
                      key={month}
                      onClick={() => setSelectedMonth(monthNum)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                        isSelected
                          ? 'bg-steel-600 text-white'
                          : isRecommended
                            ? 'bg-sapphire-50 text-sapphire-700 hover:bg-sapphire-100'
                            : isHighlight
                              ? 'bg-steel-100 text-midnight-700 hover:bg-steel-200'
                              : 'bg-pearl-100 text-steel-600 hover:bg-steel-100'
                      }`}
                    >
                      {month}
                      {isRecommended && !isSelected && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-sapphire-400 rounded-full" />
                      )}
                      {isHighlight && !isRecommended && !isSelected && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 bg-sapphire-600 rounded-full" />
                      )}
                    </button>
                  )
                })}
              </div>
              <div className="flex gap-4 mt-3 text-xs text-steel-500">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-sapphire-400 rounded-full" /> Best time to visit
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-sapphire-600 rounded-full" /> Special events
                </span>
              </div>
            </div>

            {/* Selected Month Details */}
            {citySeasons[decodedCity]?.monthlyGuide[selectedMonth] && (
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-midnight-900">
                      {monthNamesFull[selectedMonth - 1]} in {decodedCity}
                    </h3>
                    {citySeasons[decodedCity].monthlyGuide[selectedMonth].recommended && (
                      <span className="inline-flex items-center gap-1 text-sm text-sapphire-600 font-medium mt-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Recommended time to visit
                      </span>
                    )}
                  </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                  <div className="bg-sapphire-50 rounded-lg p-3">
                    <div className="text-steel-700 text-xs font-medium mb-1">Weather</div>
                    <div className="font-semibold text-midnight-900">{citySeasons[decodedCity].monthlyGuide[selectedMonth].weather}</div>
                    <div className="text-sm text-steel-600">{citySeasons[decodedCity].monthlyGuide[selectedMonth].temp}</div>
                  </div>
                  <div className="bg-sapphire-50 rounded-lg p-3">
                    <div className="text-sapphire-600 text-xs font-medium mb-1">Crowds</div>
                    <div className="font-semibold text-midnight-900">{citySeasons[decodedCity].monthlyGuide[selectedMonth].crowd}</div>
                  </div>
                  <div className="bg-pearl-200 rounded-lg p-3">
                    <div className="text-steel-600 text-xs font-medium mb-1">Prices</div>
                    <div className="font-semibold text-midnight-900">{citySeasons[decodedCity].monthlyGuide[selectedMonth].price}</div>
                  </div>
                  <div className="bg-steel-50 rounded-lg p-3 md:col-span-1 col-span-2">
                    <div className="text-steel-700 text-xs font-medium mb-1">What to Expect</div>
                    <div className="font-medium text-midnight-900 text-sm">{citySeasons[decodedCity].monthlyGuide[selectedMonth].note}</div>
                  </div>
                </div>

                {/* Events This Month */}
                {citySeasons[decodedCity].events.filter(e => e.month === selectedMonth).length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-steel-700 mb-3">Events & Highlights in {monthNamesFull[selectedMonth - 1]}</h4>
                    <div className="space-y-2">
                      {citySeasons[decodedCity].events
                        .filter(e => e.month === selectedMonth)
                        .map((event, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start gap-3 p-3 rounded-lg ${
                              event.highlight ? 'bg-sapphire-50 border border-sapphire-200' : 'bg-pearl-100'
                            }`}
                          >
                            <span className="text-2xl">{event.icon}</span>
                            <div>
                              <div className="font-medium text-midnight-900 flex items-center gap-2">
                                {event.name}
                                {event.highlight && (
                                  <span className="px-2 py-0.5 bg-sapphire-200 text-sapphire-800 text-xs rounded-full font-medium">
                                    Must See
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-steel-600 mt-0.5">{event.desc}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* No Events Message */}
                {citySeasons[decodedCity].events.filter(e => e.month === selectedMonth).length === 0 && (
                  <div className="text-center py-4 text-steel-500 text-sm">
                    No major events this month, but still a great time to explore the city's regular attractions.
                  </div>
                )}
              </div>
            )}

            {/* Best Months Summary */}
            <div className="px-5 py-4 bg-pearl-100 border-t border-steel-100">
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-steel-500">Best months to visit: </span>
                  <span className="font-medium text-midnight-900">
                    {citySeasons[decodedCity].bestMonths.map(m => monthNamesFull[m - 1]).join(', ')}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedMonth(citySeasons[decodedCity].bestMonths[0])}
                  className="text-sm text-steel-700 hover:text-sapphire-700 font-medium"
                >
                  View best month →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Areas to Explore */}
      {cityAreas[decodedCity] && (
        <div className="mb-8">
          <h2 className="font-display text-xl font-semibold text-midnight-900 mb-4">Areas to Explore</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {cityAreas[decodedCity].map((area) => (
              <button
                key={area.name}
                onClick={() => setActiveCategory('all')} // Could filter by area in future
                className="bg-white rounded-xl border border-steel-200 p-4 text-left hover:border-steel-300 hover:shadow-md transition-all group"
              >
                <div className="text-2xl mb-2">{area.icon}</div>
                <h3 className="font-semibold text-midnight-900 group-hover:text-steel-700 transition-colors">{area.name}</h3>
                <p className="text-xs text-steel-700 font-medium mt-0.5">{area.vibe}</p>
                <p className="text-xs text-steel-500 mt-1 line-clamp-2">{area.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Things To Do */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-secondary-900 tracking-tight">Experiences in {decodedCity}</h2>
            <p className="text-secondary-500 text-sm mt-1">Curated activities for the discerning traveler</p>
          </div>
          <button
            onClick={handlePlanTrip}
            className="btn-primary hidden sm:flex items-center gap-2"
          >
            Plan Your Trip
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Category Navigation */}
        <div className="sticky top-18 z-10 bg-luxury-cream/98 backdrop-blur-md -mx-6 lg:-mx-12 px-6 lg:px-12 mb-10 border-b border-secondary-200">
          <div className="flex gap-1 overflow-x-auto hide-scrollbar">
            {[
              { key: 'all', label: 'All' },
              { key: 'attractions', label: 'Landmarks' },
              { key: 'restaurants', label: 'Dining' },
              { key: 'outdoors', label: 'Nature' },
              { key: 'culture', label: 'Culture' },
              { key: 'nightlife', label: 'Nightlife' },
            ].map(({ key, label }) => {
              const count = key === 'all' ? activities?.length : activities?.filter(a => a.category === key).length
              const isActive = activeCategory === key
              return (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className={`relative px-4 py-4 text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-secondary-900'
                      : 'text-secondary-400 hover:text-secondary-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {label}
                    {count > 0 && (
                      <span className={`text-xs tabular-nums ${
                        isActive ? 'text-secondary-600' : 'text-secondary-400'
                      }`}>
                        {count}
                      </span>
                    )}
                  </span>
                  {/* Active indicator */}
                  <span className={`absolute bottom-0 left-2 right-2 h-0.5 rounded-full transition-all ${
                    isActive ? 'bg-primary-500' : 'bg-transparent'
                  }`} />
                </button>
              )
            })}
          </div>
        </div>

        {/* Loading State */}
        {activitiesLoading ? (
          <div className="space-y-10">
            {[1, 2].map((i) => (
              <div key={i}>
                <div className="animate-pulse mb-4">
                  <div className="h-5 bg-steel-200 rounded w-32 mb-2"></div>
                  <div className="h-3 bg-steel-100 rounded w-48"></div>
                </div>
                <div className="flex gap-5 overflow-hidden">
                  {[1, 2, 3, 4].map((j) => (
                    <div key={j} className="flex-shrink-0 w-72">
                      <div className="animate-pulse">
                        <div className="h-44 bg-steel-200 rounded-2xl mb-4"></div>
                        <div className="h-4 bg-steel-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-steel-100 rounded w-full"></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : activities?.length > 0 ? (
          <div className="space-y-12">
            {/* Category Sections - Horizontal Luxury Cards */}
            {['attractions', 'restaurants', 'outdoors', 'culture', 'nightlife']
              .filter(cat => activeCategory === 'all' || activeCategory === cat)
              .map((category) => {
                const categoryActivities = activities.filter(a => a.category === category)
                if (categoryActivities.length === 0) return null

                const categoryLabels = {
                  attractions: { title: 'Iconic Landmarks', subtitle: 'Must-see destinations that define the city' },
                  restaurants: { title: 'Culinary Experiences', subtitle: 'Exceptional cuisine for discerning palates' },
                  outdoors: { title: 'Nature & Adventure', subtitle: 'Escape into stunning natural landscapes' },
                  culture: { title: 'Arts & Heritage', subtitle: 'Immerse yourself in local traditions' },
                  nightlife: { title: 'Evening & Nightlife', subtitle: 'Where the city comes alive after dark' },
                }

                return (
                  <div key={category} className="relative">
                    {/* Category Header */}
                    <div className="flex items-end justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-semibold text-secondary-900 tracking-tight">
                          {categoryLabels[category]?.title || category}
                        </h3>
                        <p className="text-sm text-secondary-500 mt-0.5">
                          {categoryLabels[category]?.subtitle}
                        </p>
                      </div>
                      {categoryActivities.length > 4 && (
                        <button
                          onClick={() => setActiveCategory(category)}
                          className="text-sm text-secondary-500 hover:text-secondary-900 font-medium flex items-center gap-1 transition-colors"
                        >
                          View all
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      )}
                    </div>

                    {/* Horizontal Scroll Container */}
                    <div className="relative -mx-6 lg:-mx-12 px-6 lg:px-12">
                      <div className="flex gap-5 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
                        {categoryActivities.slice(0, 8).map((activity, idx) => (
                          <Link
                            key={activity.id || activity.name}
                            to={`/activity/${activity.id}`}
                            className="group flex-shrink-0 w-72 lg:w-80 snap-start"
                          >
                            {/* Card Container */}
                            <div className="relative h-44 rounded-2xl overflow-hidden mb-4 shadow-md group-hover:shadow-xl transition-all duration-300">
                              {/* Image with gradient overlay */}
                              <img
                                src={activity.image || getActivityImage(activity.name, category, decodedCity)}
                                alt={activity.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                loading="lazy"
                              />
                              {/* Elegant gradient overlay */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>

                              {/* Top badges */}
                              <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                                {idx === 0 && (
                                  <span className="px-2.5 py-1 bg-primary-500/90 backdrop-blur-sm text-white text-xs font-medium rounded-full">
                                    Featured
                                  </span>
                                )}
                                {idx !== 0 && <span></span>}
                                {activity.rating && (
                                  <div className="px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-semibold flex items-center gap-1">
                                    <span className="text-primary-500">★</span> {activity.rating}
                                  </div>
                                )}
                              </div>

                              {/* Bottom content overlay */}
                              <div className="absolute bottom-0 left-0 right-0 p-4">
                                <h4 className="text-white font-medium text-base leading-tight drop-shadow-lg line-clamp-1">
                                  {activity.name}
                                </h4>
                              </div>
                            </div>

                            {/* Card Details */}
                            <div className="px-0.5">
                              <p className="text-sm text-secondary-600 line-clamp-2 leading-relaxed mb-2">
                                {activity.description}
                              </p>
                              <div className="flex items-center justify-between">
                                {activity.priceLevel !== undefined && (
                                  <span className="text-sm font-medium text-secondary-700">
                                    {'$'.repeat(activity.priceLevel || 1)}
                                    <span className="text-secondary-300">{'$'.repeat(4 - (activity.priceLevel || 1))}</span>
                                  </span>
                                )}
                                <span className="text-xs text-secondary-400 font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  Details
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </span>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              })}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-steel-200 p-12 text-center">
            <div className="text-5xl mb-4">🗺️</div>
            <h3 className="text-lg font-semibold text-midnight-900 mb-2">Discovering {decodedCity}...</h3>
            <p className="text-steel-500 mb-6 max-w-md mx-auto">
              We're still curating the best activities for this destination.
              In the meantime, explore the areas above or plan your trip to discover local gems.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handlePlanTrip}
                className="px-6 py-2.5 bg-sapphire-500 text-white rounded-lg hover:bg-sapphire-600 transition-colors font-medium"
              >
                Plan Your Trip
              </button>
              <Link
                to="/contribute"
                className="px-6 py-2.5 border border-steel-300 text-steel-700 rounded-lg hover:bg-pearl-100 transition-colors font-medium"
              >
                Suggest Activities
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
