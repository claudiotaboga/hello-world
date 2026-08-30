import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import StatusBadge from '../components/StatusBadge.jsx'
import RevisionFields from '../components/RevisionFields.jsx'

const emptyRevision = { status: '', date: '', validity: '', weight: '' }

export default function ShipOffersPage() {
  const { shipId } = useParams()
  const [ship, setShip] = useState(null)
  const [offers, setOffers] = useState([])
  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [project, setProject] = useState('')
  const [revision, setRevision] = useState(emptyRevision)

  function load() {
    setLoading(true)
    Promise.all([api.getShip(shipId), api.getOffers(shipId), api.getStatuses()])
      .then(([shipData, offersData, statusesData]) => {
        setShip(shipData)
        setOffers(offersData)
        setStatuses(statusesData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [shipId])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      await api.createOffer({ ship_id: Number(shipId), project, ...revision })
      setProject('')
      setRevision(emptyRevision)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this offer and its revision history?')) return
    try {
      await api.deleteOffer(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <p>Loading…</p>

  return (
    <div>
      <p>
        <Link to="/">&larr; All ships</Link>
      </p>
      <h1>{ship?.name}</h1>
      {ship?.imo && <p className="card-subtitle">IMO {ship.imo}</p>}
      {error && <p className="error">{error}</p>}

      <h2>New offer</h2>
      <form className="stacked-form" onSubmit={handleCreate}>
        <label>
          Project
          <input value={project} onChange={(e) => setProject(e.target.value)} required />
        </label>
        <RevisionFields statuses={statuses} values={revision} onChange={setRevision} />
        <button type="submit">Create offer</button>
      </form>

      <h2>Offers</h2>
      {offers.length === 0 ? (
        <p className="empty">No offers for this ship yet.</p>
      ) : (
        <table className="offers-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Rev.</th>
              <th>Status</th>
              <th>Date</th>
              <th>Validity</th>
              <th>Weight (t)</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {offers.map((offer) => (
              <tr key={offer.id}>
                <td>
                  <Link to={`/offers/${offer.id}`}>{offer.project}</Link>
                </td>
                <td>{offer.revision_number}</td>
                <td>
                  <StatusBadge status={offer.status} />
                </td>
                <td>{offer.date}</td>
                <td>{offer.validity}</td>
                <td>{offer.weight}</td>
                <td>
                  <button className="link-danger" onClick={() => handleDelete(offer.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
