import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import StatusBadge from '../components/StatusBadge.jsx'
import RevisionFields from '../components/RevisionFields.jsx'

const emptyRevision = { status: '', date: '', validity: '', weight: '' }

export default function OfferDetailPage() {
  const { offerId } = useParams()
  const [offer, setOffer] = useState(null)
  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(emptyRevision)

  function load() {
    setLoading(true)
    Promise.all([api.getOffer(offerId), api.getStatuses()])
      .then(([offerData, statusesData]) => {
        setOffer(offerData)
        setStatuses(statusesData)
        const latest = offerData.revisions[0]
        setRevision({
          status: latest.status,
          date: latest.date,
          validity: latest.validity,
          weight: latest.weight,
        })
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [offerId])

  async function handleAddRevision(e) {
    e.preventDefault()
    setError('')
    try {
      await api.addRevision(offerId, revision)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <p>Loading…</p>
  if (!offer) return <p>Offer not found.</p>

  return (
    <div>
      <p>
        <Link to={`/ships/${offer.ship_id}`}>&larr; {offer.ship_name}</Link>
      </p>
      <h1>{offer.project}</h1>
      {error && <p className="error">{error}</p>}

      <h2>New revision</h2>
      <form className="stacked-form" onSubmit={handleAddRevision}>
        <RevisionFields statuses={statuses} values={revision} onChange={setRevision} />
        <button type="submit">Save revision</button>
      </form>

      <h2>Revision history</h2>
      <table className="offers-table">
        <thead>
          <tr>
            <th>Rev.</th>
            <th>Status</th>
            <th>Date</th>
            <th>Validity</th>
            <th>Weight (t)</th>
            <th>Recorded</th>
          </tr>
        </thead>
        <tbody>
          {offer.revisions.map((rev) => (
            <tr key={rev.id}>
              <td>{rev.revision_number}</td>
              <td>
                <StatusBadge status={rev.status} />
              </td>
              <td>{rev.date}</td>
              <td>{rev.validity}</td>
              <td>{rev.weight}</td>
              <td>{rev.created_at}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
