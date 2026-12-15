import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient.js'
import {
  PRODUCTS,
  LIVESTOCK,
  productThumb,
  enrichProductFilters,
  LOCATION_DISTANCE_KM,
  PERISHABLE_CATEGORIES,
  hashId,
} from '../data/catalog.js'

const NEW_DAYS = 7
const isNewListing = (created) => {
  const t = Date.parse(created)
  return !isNaN(t) && Date.now() - t < NEW_DAYS * 86400000
}
const sellerFields = (row, sellers) => {
  const s = sellers[row.seller_id]
  return { sellerId: row.seller_id || null, sellerName: s?.full_name || 'AgriBay Seller', sellerAvatar: s?.avatar_url || '' }
}

function apiProductToCard(p, sellers) {
  const base = {
    id: 'db-p-' + p.id,
    name: p.name,
    price: Number(p.price),
    unit: p.unit || 'unit',
    category: p.category || 'Farm Goods',
    location: p.location || 'Location on request',
    stock: Number(p.stock || 0),
    image: p.image_url || productThumb({ id: p.id, name: p.name, category: p.category || 'Farm Goods' }),
    service: !!p.is_service && p.is_service !== '0',
    live: true,
    createdAt: p.created_at,
    ...sellerFields(p, sellers),
  }
  // Give live listings the same filter fields as the demo catalogue so the filters never crash.
  const e = enrichProductFilters(base)
  const perishable = PERISHABLE_CATEGORIES.has(e.category)
  return {
    ...e,
    badge: isNewListing(p.created_at) ? 'New' : e.badge,
    onSale: false,
    specialOffer: false,
    distanceKm: LOCATION_DISTANCE_KM[e.location] ?? 100,
    freshDays: (perishable ? 1 : 6) + (hashId(String(p.id)) % (perishable ? 5 : 20)),
  }
}

function apiLivestockToCard(l, sellers) {
  const unitMap = { per_animal: 'animal', per_kg: 'kg', lot: 'lot', contact_seller: 'enquiry' }
  return {
    id: 'db-l-' + l.id,
    species: l.species ? l.species[0].toUpperCase() + l.species.slice(1) : 'Other',
    breed: l.breed || '—',
    title: l.listing_title,
    price: Number(l.price || 0),
    unit: unitMap[l.price_type] || 'animal',
    location: l.location,
    age: l.age_months ? `${l.age_months} months` : 'Age on request',
    weight: l.weight_kg ? `${l.weight_kg} kg` : 'Weight on request',
    qty: Number(l.quantity || 1),
    image: l.image_url || `/imgs/animals/${(l.species || '').toLowerCase()}.svg`,
    live: true,
    isNew: isNewListing(l.created_at),
    createdAt: l.created_at,
    ...sellerFields(l, sellers),
  }
}

async function fetchRows(table) {
  const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false })
  if (error) {
    console.warn('AgriBay: could not load ' + table + ':', error.message)
    return null // null = could not load (different from "loaded, but empty")
  }
  return data || []
}

// Public seller cards (name, photo, farm town) from the seller_public view - see seller_marketplace_update.sql
async function fetchSellers(rows) {
  const ids = [...new Set(rows.map((r) => r.seller_id).filter(Boolean))]
  if (!ids.length) return {}
  const { data, error } = await supabase.from('seller_public').select('id, full_name, avatar_url, farm_location, created_at').in('id', ids)
  if (error) {
    console.warn('AgriBay: could not load seller profiles:', error.message)
    return {}
  }
  return Object.fromEntries((data || []).map((s) => [s.id, s]))
}

// Demo catalogue + live seller listings from Supabase (live ones first, like the original).
// `loaded` is true only when both tables were read successfully - the Saved page uses it to know
// whether a missing saved item was really deleted (and not just "we are offline").
export function useCatalog() {
  const [live, setLive] = useState({ products: [], livestock: [], sellers: {}, loaded: false })

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchRows('products'), fetchRows('livestock')])
      .then(async ([p, l]) => {
        const sellers = await fetchSellers([...(p || []), ...(l || [])])
        if (cancelled) return
        setLive({
          products: (p || []).map((x) => apiProductToCard(x, sellers)),
          livestock: (l || []).map((x) => apiLivestockToCard(x, sellers)),
          sellers,
          loaded: p !== null && l !== null,
        })
      })
      .catch((e) => console.warn('AgriBay: live listings unavailable, showing demo catalogue only.', e))
    return () => {
      cancelled = true
    }
  }, [])

  return {
    products: [...live.products, ...PRODUCTS],
    livestock: [...live.livestock, ...LIVESTOCK],
    sellers: live.sellers,
    loaded: live.loaded,
  }
}
