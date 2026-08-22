import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

export async function getAuthStatus() {
  const { data } = await api.get('/auth/status');
  return data;
}

export async function logout() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function listRecords(objectName, nextUrl = null) {
  const params = nextUrl ? { nextUrl } : {};
  const { data } = await api.get(`/api/records/${encodeURIComponent(objectName)}`, { params });
  return data;
}

export async function getRecord(objectName, id) {
  const { data } = await api.get(`/api/records/${encodeURIComponent(objectName)}/${encodeURIComponent(id)}`);
  return data;
}

export async function createRecord(objectName, payload) {
  const { data } = await api.post(`/api/records/${encodeURIComponent(objectName)}`, payload);
  return data;
}

export async function updateRecord(objectName, id, payload) {
  const { data } = await api.put(`/api/records/${encodeURIComponent(objectName)}/${encodeURIComponent(id)}`, payload);
  return data;
}

export async function deleteRecord(objectName, id) {
  const { data } = await api.delete(`/api/records/${encodeURIComponent(objectName)}/${encodeURIComponent(id)}`);
  return data;
}

export default api;
