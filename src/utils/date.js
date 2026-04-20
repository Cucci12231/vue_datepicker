/**
 * 日期工具函数
 */

/**
 * 格式化日期
 * @param {Date} date - 日期对象
 * @param {string} format - 格式字符串 (YYYY-MM-DD 或 MM-DD-YYYY)
 * @returns {string} 格式化后的日期字符串
 */
export function formatDate(date, format = 'YYYY-MM-DD') {
  if (!date) return ''
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  
  if (format === 'MM-DD-YYYY') {
    return `${month}-${day}-${year}`
  }
  
  return `${year}-${month}-${day}`
}

/**
 * 解析日期字符串
 * @param {string} dateStr - 日期字符串
 * @param {string} format - 格式字符串
 * @returns {Date|null} 日期对象
 */
export function parseDate(dateStr, format = 'YYYY-MM-DD') {
  if (!dateStr) return null
  
  let year, month, day
  
  if (format === 'MM-DD-YYYY') {
    const parts = dateStr.split('-')
    if (parts.length !== 3) return null
    month = parseInt(parts[0], 10) - 1
    day = parseInt(parts[1], 10)
    year = parseInt(parts[2], 10)
  } else {
    const parts = dateStr.split('-')
    if (parts.length !== 3) return null
    year = parseInt(parts[0], 10)
    month = parseInt(parts[1], 10) - 1
    day = parseInt(parts[2], 10)
  }
  
  const date = new Date(year, month, day)
  
  if (isNaN(date.getTime())) return null
  
  return date
}

/**
 * 获取月份的第一天是星期几
 * @param {number} year - 年份
 * @param {number} month - 月份 (0-11)
 * @returns {number} 星期几 (0-6, 0是周日)
 */
export function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

/**
 * 获取月份的总天数
 * @param {number} year - 年份
 * @param {number} month - 月份 (0-11)
 * @returns {number} 天数
 */
export function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

/**
 * 比较两个日期是否是同一天
 * @param {Date} date1 - 第一个日期
 * @param {Date} date2 - 第二个日期
 * @returns {boolean} 是否是同一天
 */
export function isSameDay(date1, date2) {
  if (!date1 || !date2) return false
  
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  )
}

/**
 * 检查日期1是否早于日期2
 * @param {Date} date1 - 第一个日期
 * @param {Date} date2 - 第二个日期
 * @returns {boolean} 是否早于
 */
export function isBefore(date1, date2) {
  if (!date1 || !date2) return false
  
  const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate())
  const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate())
  
  return d1.getTime() < d2.getTime()
}

/**
 * 检查日期是否在两个日期之间
 * @param {Date} date - 要检查的日期
 * @param {Date} startDate - 开始日期
 * @param {Date} endDate - 结束日期
 * @returns {boolean} 是否在范围内
 */
export function isBetween(date, startDate, endDate) {
  if (!date || !startDate || !endDate) return false
  
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  const e = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
  
  return d.getTime() >= s.getTime() && d.getTime() <= e.getTime()
}

/**
 * 获取今天的日期（时间部分置零）
 * @returns {Date} 今天的日期
 */
export function getToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/**
 * 检查日期是否是过去的日期
 * @param {Date} date - 要检查的日期
 * @returns {boolean} 是否是过去的日期
 */
export function isPast(date) {
  if (!date) return false
  return isBefore(date, getToday())
}

/**
 * 获取月份显示名称
 * @param {number} month - 月份 (0-11)
 * @returns {string} 月份名称
 */
export function getMonthName(month) {
  const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
  return months[month]
}

/**
 * 获取星期显示名称
 * @param {number} day - 星期几 (0-6)
 * @param {boolean} short - 是否使用简称
 * @returns {string} 星期名称
 */
export function getWeekdayName(day, short = true) {
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  const weekdaysFull = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  return short ? weekdays[day] : weekdaysFull[day]
}

/**
 * 生成日历网格数据
 * @param {number} year - 年份
 * @param {number} month - 月份 (0-11)
 * @returns {Array} 日历网格数据，6行7列
 */
export function generateCalendarGrid(year, month) {
  const firstDay = getFirstDayOfMonth(year, month)
  const daysInMonth = getDaysInMonth(year, month)
  const daysInPrevMonth = getDaysInMonth(year, month - 1)
  
  const grid = []
  let currentDate = 1
  let prevMonthDate = daysInPrevMonth - firstDay + 1
  let nextMonthDate = 1
  
  for (let week = 0; week < 6; week++) {
    const weekDays = []
    
    for (let day = 0; day < 7; day++) {
      const index = week * 7 + day
      let dateObj = null
      let type = 'current' // current, prev, next
      
      if (index < firstDay) {
        // 上个月的日期
        dateObj = new Date(year, month - 1, prevMonthDate)
        type = 'prev'
        prevMonthDate++
      } else if (currentDate <= daysInMonth) {
        // 当前月的日期
        dateObj = new Date(year, month, currentDate)
        type = 'current'
        currentDate++
      } else {
        // 下个月的日期
        dateObj = new Date(year, month + 1, nextMonthDate)
        type = 'next'
        nextMonthDate++
      }
      
      weekDays.push({
        date: dateObj,
        type: type,
        day: dateObj.getDate()
      })
    }
    
    grid.push(weekDays)
  }
  
  return grid
}
