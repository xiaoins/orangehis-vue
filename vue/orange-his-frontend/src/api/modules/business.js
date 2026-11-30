import { get, post } from '../request'

const base = '/api/business'
export const fetchRecordsApi = (resource, params) => get(`${base}/${resource}`, params)
export const fetchRecordApi = (resource, id) => get(`${base}/${resource}/${encodeURIComponent(id)}`)
export const createRecordApi = (resource, data) => post(`${base}/${resource}`, data)
export const updateRecordApi = (resource, id, data) => post(`${base}/${resource}/${encodeURIComponent(id)}/update`, data)
export const actOnRecordApi = (resource, id, action, data) => post(`${base}/${resource}/${encodeURIComponent(id)}/actions/${action}`, data)
export const fetchBusinessOverviewApi = (params) => get(`${base}/overview`, params)
