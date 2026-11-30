/** 统一错误规整：区分认证、权限、参数、网络、超时等，不向用户暴露堆栈/SQL */
export function normalizeError(error) {
  if (!error) {
    return { code: 'UNKNOWN', message: '未知错误' }
  }

  if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
    return { code: 'TIMEOUT', message: '请求超时，请稍后重试' }
  }

  if (error.message === 'Network Error' || !error.response) {
    return { code: 'NETWORK', message: '网络异常，请检查网络连接' }
  }

  const { status, data } = error.response
  const serverMessage = data?.message

  switch (status) {
    case 400:
      return { code: 'BAD_REQUEST', message: serverMessage || '请求参数有误' }
    case 401:
      return { code: 'UNAUTHORIZED', message: '登录状态已失效，请重新登录' }
    case 403:
      return { code: 'FORBIDDEN', message: '没有权限执行该操作' }
    case 404:
      return { code: 'NOT_FOUND', message: '请求的数据不存在' }
    case 409:
      return { code: 'CONFLICT', message: serverMessage || '当前业务状态不允许该操作' }
    case 429:
      return { code: 'RATE_LIMITED', message: '操作过于频繁，请稍后重试' }
    default:
      if (status >= 500) {
        return { code: 'SERVER_ERROR', message: '服务暂时不可用，请稍后重试' }
      }
      return { code: `HTTP_${status}`, message: serverMessage || '请求失败' }
  }
}
