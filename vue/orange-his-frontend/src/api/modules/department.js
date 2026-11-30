import { get } from '../request'

export function fetchAccessibleDepartmentsApi(config) {
  return get('/api/departments/accessible', undefined, config)
}
