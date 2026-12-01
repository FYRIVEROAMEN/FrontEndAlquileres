import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
});

// Reservas

export const getReservas = () => api.get('/reservas').then((res) => res.data);
export const createReserva = (data) => api.post('/reservas', data).then((res) => res.data);
export const updatePagoReserva = (id, data) =>
  api.patch(`/reservas/${id}/pago`, data).then((res) => res.data);

export const deleteMovimiento = (id) =>
  api.delete(`/movimientos/${id}`).then((res) => res.data);

export const deleteReserva = (id) =>
  api.delete(`/reservas/${id}`).then((res) => res.data);

// Caja (Ingresos y Egresos)
export const getMovimientos = () => api.get('/movimientos').then((res) => res.data);
export const createMovimiento = (data) => api.post('/movimientos', data).then((res) => res.data);

// Limpiezas
export const getLimpiezas = () => api.get('/limpiezas').then((res) => res.data);
export const createLimpieza = (data) => api.post('/limpiezas', data).then((res) => res.data);
export const updateLimpieza = (id, data) =>
  api.patch(`/limpiezas/${id}`, data).then((res) => res.data);

export default api;