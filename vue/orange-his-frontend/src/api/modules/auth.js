import { get, post } from '../request'

export function loginApi(payload) {
  return post('/api/auth/login', payload)
}

export function logoutApi() {
  return post('/api/auth/logout')
}

export function fetchCurrentUserApi() {
  return get('/api/auth/me')
}
