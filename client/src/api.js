const BASE = '/api';

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getStatuses: () => request('/statuses'),

  getShips: () => request('/ships'),
  getShip: (id) => request(`/ships/${id}`),
  createShip: (data) => request('/ships', { method: 'POST', body: JSON.stringify(data) }),
  deleteShip: (id) => request(`/ships/${id}`, { method: 'DELETE' }),

  getOffers: (shipId) => request(shipId ? `/offers?ship_id=${shipId}` : '/offers'),
  getOffer: (id) => request(`/offers/${id}`),
  createOffer: (data) => request('/offers', { method: 'POST', body: JSON.stringify(data) }),
  deleteOffer: (id) => request(`/offers/${id}`, { method: 'DELETE' }),
  addRevision: (offerId, data) =>
    request(`/offers/${offerId}/revisions`, { method: 'POST', body: JSON.stringify(data) }),
};
