import { Routes, Route, Link } from 'react-router-dom'
import ShipsPage from './pages/ShipsPage.jsx'
import ShipOffersPage from './pages/ShipOffersPage.jsx'
import OfferDetailPage from './pages/OfferDetailPage.jsx'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="app-title">Ship Offers</Link>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<ShipsPage />} />
          <Route path="/ships/:shipId" element={<ShipOffersPage />} />
          <Route path="/offers/:offerId" element={<OfferDetailPage />} />
        </Routes>
      </main>
    </div>
  )
}
