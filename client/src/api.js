const BASE = '/api';

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `Erreur ${res.status}`);
  }
  return res.json();
}

export const api = {
  get:    (path)        => req('GET',    path),
  post:   (path, body)  => req('POST',   path, body),
  patch:  (path, body)  => req('PATCH',  path, body),
  delete: (path)        => req('DELETE', path),
};

// ── Contenants ──
export const contenants = {
  list:   ()   => api.get('/contenants'),
  get:    (id) => api.get(`/contenants/${id}`),
  create: (d)  => api.post('/contenants', d),
  update: (id, d) => api.patch(`/contenants/${id}`, d),
};

// ── Produits ──
export const produits = {
  list:   ()   => api.get('/produits'),
  get:    (id) => api.get(`/produits/${id}`),
  create: (d)  => api.post('/produits', d),
};

// ── Emplacements ──
export const emplacements = {
  list:   ()  => api.get('/emplacements'),
  create: (d) => api.post('/emplacements', d),
};

// ── Référentiels ──
export const ref = {
  list:   ()     => api.get('/ref'),
  byType: (type) => api.get(`/ref/${type}`),
  create: (d)    => api.post('/ref', d),
  delete: (id)   => api.delete(`/ref/${id}`),
};

// ── Opérations ──
export const operations = {
  list:       ()   => api.get('/operations'),
  get:        (id) => api.get(`/operations/${id}`),
  entonnage:  (d)  => api.post('/operations/entonnage',  d),
  transfert:  (d)  => api.post('/operations/transfert',  d),
  deplacement:(d)  => api.post('/operations/deplacement', d),
  assemblage: (d)  => api.post('/operations/assemblage', d),
  inventaire: (d)  => api.post('/operations/inventaire', d),
};

// ── Cuvées ──
export const cuvees = {
  list: ()    => api.get('/cuvees'),
  get:  (id)  => api.get(`/cuvees/${id}`),
  update:(id, d) => api.patch(`/cuvees/${id}`, d),
};
