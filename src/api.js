// src/api.js
import API_BASE from './config';

async function get(action, params = {}) {
  const url = new URL(API_BASE);
  url.searchParams.set('action', action);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  return res.json();
}

async function post(action, body = {}) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    body: JSON.stringify({ action, ...body }),
  });
  return res.json();
}

export const api = {
  login: (prn, password) => get('login', { prn, password }),
  register: (data) => post('register', data),

  getSeats: () => get('getSeats'),
  bookSeat: (data) => post('bookSeat', data),
  releaseSeat: (seat_id, booking_id) => post('releaseSeat', { seat_id, booking_id }),

  getUsers: (status) => get('getUsers', status ? { status } : {}),
  approveUser: (prn) => post('approveUser', { prn }),
  rejectUser: (prn) => post('rejectUser', { prn }),

  getBookings: (params) => get('getBookings', params || {}),
  getComplaints: () => get('getComplaints'),
  raiseComplaint: (data) => post('raiseComplaint', data),
  resolveComplaint: (complaint_id) => post('resolveComplaint', { complaint_id }),
};