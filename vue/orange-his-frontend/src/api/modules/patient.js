import { get } from '../request'

// 患者检索通过授权接口返回有限结果，不下载全量患者进行前端搜索。
export function searchPatientsApi(keyword, config, scope = {}) {
  return get('/api/patients/search', { ...scope, keyword }, config)
}
