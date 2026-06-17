const BASE = '/api';

async function request(method, path, body, isFormData = false) {
  const opts = { method, headers: {} };
  if (body && !isFormData) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  } else if (isFormData) {
    opts.body = body;
  }
  const res = await fetch(BASE + path, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
}

const get  = (path) => request('GET', path);
const post = (path, body) => request('POST', path, body);
const put  = (path, body) => request('PUT', path, body);
const del  = (path) => request('DELETE', path);
const postForm = (path, formData) => request('POST', path, formData, true);

export const ref = {
  getAll: () => get('/ref'),
  getByType: (type) => get(`/ref?type=${type}`),
  create: (type, valeur) => post('/ref', { type, valeur }),
  remove: (id) => del(`/ref/${id}`),
};

export const emplacements = {
  salles: () => get('/emplacements/salles'),
  createSalle: (data) => post('/emplacements/salles', data),
  updateSalle: (id, data) => put(`/emplacements/salles/${id}`, data),
  deleteSalle: (id) => del(`/emplacements/salles/${id}`),
  list: () => get('/emplacements'),
  cascade: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/emplacements/cascade${qs ? '?' + qs : ''}`);
  },
  create: (data) => post('/emplacements', data),
  remove: (id) => del(`/emplacements/${id}`),
};

export const produits = {
  list: () => get('/produits'),
  get: (id) => get(`/produits/${id}`),
  create: (data) => post('/produits', data),
  update: (id, data) => put(`/produits/${id}`, data),
};

export const contenants = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/contenants${qs ? '?' + qs : ''}`);
  },
  get: (id) => get(`/contenants/${id}`),
  create: (data) => post('/contenants', data),
  update: (id, data) => put(`/contenants/${id}`, data),
  historique: (id, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/contenants/${id}/historique${qs ? '?' + qs : ''}`);
  },
};

export const cuvees = {
  list: () => get('/cuvees'),
  get: (id) => get(`/cuvees/${id}`),
};

export const operations = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return get(`/operations${qs ? '?' + qs : ''}`);
  },
  entonnage: (data) => post('/operations/entonnage', data),
  deplacement: (data) => post('/operations/deplacement', data),
  transfert: (data) => post('/operations/transfert', data),
  assemblage: (data) => post('/operations/assemblage', data),
  inventaire: (formData) => postForm('/operations/inventaire', formData),
};
