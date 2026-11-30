const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function pad(value) {
  return String(value).padStart(2, '0')
}

/** 格式化为 YYYY-MM-DD */
export function formatDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 格式化为 MM-DD */
export function formatMonthDay(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 格式化为 HH:mm */
export function formatTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 格式化为 MM-DD HH:mm */
export function formatMonthDayTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${formatMonthDay(d)} ${formatTime(d)}`
}

/** 中文长日期：2026年10月15日 */
export function formatChineseDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `${d.getFullYear()}年${pad(d.getMonth() + 1)}月${pad(d.getDate())}日`
}

/** 星期几：星期四 */
export function formatWeekday(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  return `星期${WEEKDAYS[d.getDay()]}`
}

/** 近 N 天的日期序列（含当天），返回 Date[] */
export function recentDays(count, end = new Date()) {
  const days = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(end)
    d.setDate(d.getDate() - i)
    days.push(d)
  }
  return days
}
