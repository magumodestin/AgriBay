import { Container } from 'react-bootstrap'
import { ProductCard, LivestockCard, SellerAvatar } from './Cards.jsx'

// A farmer's public profile: photo, name, farm town and everything they are selling right now.
export default function SellerProfile({ sellerId, info, products, livestock, loaded, onBack, onEnquire }) {
  const mine = products.filter((p) => p.sellerId === sellerId)
  const animals = livestock.filter((a) => a.sellerId === sellerId)
  const name = info?.full_name || mine[0]?.sellerName || animals[0]?.sellerName || 'AgriBay Seller'
  const avatar = info?.avatar_url || mine[0]?.sellerAvatar || animals[0]?.sellerAvatar || ''
  const since = info?.created_at && !isNaN(new Date(info.created_at))
    ? new Date(info.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })
    : null

  if (!loaded && !mine.length && !animals.length) {
    return <Container className="py-5 text-center text-muted">Loading seller profile…</Container>
  }

  return (
    <Container className="py-4">
      <a href="#browse" onClick={(e) => { e.preventDefault(); onBack() }}>← Back to products</a>

      <div className="seller-hero">
        <SellerAvatar name={name} avatar={avatar} size={96} />
        <div>
          <h1 className="h3 mb-1">{name}</h1>
          <div className="text-muted">
            🌾 Farmer{info?.farm_location ? ` · 📍 ${info.farm_location}` : ''}{since ? ` · Member since ${since}` : ''}
          </div>
          <div className="seller-stats">
            <strong>{mine.length}</strong> product{mine.length === 1 ? '' : 's'} · <strong>{animals.length}</strong> livestock listing{animals.length === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {mine.length > 0 && (
        <>
          <h2 className="h5 mb-3">Products</h2>
          <div className="product-grid mb-4">{mine.map((p) => <ProductCard key={p.id} p={p} showSeller={false} />)}</div>
        </>
      )}
      {animals.length > 0 && (
        <>
          <h2 className="h5 mb-3">Livestock</h2>
          <div className="product-grid mb-4">{animals.map((a) => <LivestockCard key={a.id} a={a} onEnquire={onEnquire} showSeller={false} />)}</div>
        </>
      )}
      {!mine.length && !animals.length && (
        <p className="text-center text-muted py-5">This seller has nothing listed right now.</p>
      )}
    </Container>
  )
}
