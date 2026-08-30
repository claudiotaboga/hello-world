import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function ShipsPage() {
  const [ships, setShips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [imo, setImo] = useState('')

  function load() {
    setLoading(true)
    api
      .getShips()
      .then(setShips)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    try {
      await api.createShip({ name, imo })
      setName('')
      setImo('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this ship and all its offers?')) return
    try {
      await api.deleteShip(id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1>Ships</h1>
      {error && <p className="error">{error}</p>}

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          placeholder="Ship name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          placeholder="IMO number (optional)"
          value={imo}
          onChange={(e) => setImo(e.target.value)}
        />
        <button type="submit">Add ship</button>
      </form>

      {loading ? (
        <p>Loading…</p>
      ) : ships.length === 0 ? (
        <p className="empty">No ships yet. Add one above.</p>
      ) : (
        <ul className="card-list">
          {ships.map((ship) => (
            <li key={ship.id} className="card">
              <Link to={`/ships/${ship.id}`} className="card-title">
                {ship.name}
              </Link>
              {ship.imo && <span className="card-subtitle">IMO {ship.imo}</span>}
              <button className="link-danger" onClick={() => handleDelete(ship.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
