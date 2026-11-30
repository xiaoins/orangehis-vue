import { get } from '../request'

export function fetchAccessibleOrganizationsApi(config) {
  return get('/api/organizations/accessible', undefined, config)
}
