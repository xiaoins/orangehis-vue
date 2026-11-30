import { get } from '../request'

export function fetchUnreadCountApi(config) {
  return get('/api/notifications/unread-count', undefined, config)
}
