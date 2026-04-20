<template>
  <div 
    class="calendar-view"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
  >
    <!-- 日历头部 -->
    <div class="calendar-header">
      <div class="year-month">
        <span class="year">{{ currentYear }}年</span>
        <span class="month">{{ getMonthName(currentMonth) }}</span>
      </div>
      <div class="nav-buttons">
        <button class="nav-btn" @click="prevMonth" :disabled="isPrevDisabled">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
        </button>
        <button class="nav-btn" @click="nextMonth" :disabled="isNextDisabled">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 星期标题 -->
    <div class="weekdays">
      <div 
        v-for="(weekday, index) in weekdays" 
        :key="index" 
        class="weekday"
        :class="{ 'weekend': index === 0 || index === 6 }"
      >
        {{ weekday }}
      </div>
    </div>

    <!-- 日历网格 -->
    <div class="calendar-grid" :style="gridStyle">
      <!-- 上一个月 -->
      <div class="month-panel prev-month">
        <div class="week-row" v-for="(week, weekIndex) in prevCalendarGrid" :key="weekIndex">
          <div 
            v-for="(day, dayIndex) in week" 
            :key="dayIndex"
            class="day-cell other-month"
          >
            {{ day.day }}
          </div>
        </div>
      </div>

      <!-- 当前月 -->
      <div class="month-panel current-month">
        <div class="week-row" v-for="(week, weekIndex) in calendarGrid" :key="weekIndex">
          <div 
            v-for="(day, dayIndex) in week" 
            :key="dayIndex"
            class="day-cell"
            :class="getDayClass(day)"
            @click="selectDate(day.date)"
          >
            <span class="day-number">{{ day.day }}</span>
            <div v-if="isStartDate(day.date)" class="range-start-marker"></div>
            <div v-if="isEndDate(day.date)" class="range-end-marker"></div>
          </div>
        </div>
      </div>

      <!-- 下一个月 -->
      <div class="month-panel next-month">
        <div class="week-row" v-for="(week, weekIndex) in nextCalendarGrid" :key="weekIndex">
          <div 
            v-for="(day, dayIndex) in week" 
            :key="dayIndex"
            class="day-cell other-month"
          >
            {{ day.day }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { 
  getMonthName, 
  generateCalendarGrid, 
  isSameDay, 
  isBefore, 
  isBetween, 
  isPast,
  getToday
} from '../utils/date.js'

const props = defineProps({
  modelValue: {
    type: [Date, Array],
    default: null
  },
  selectionMode: {
    type: String,
    default: 'single', // 'single' | 'range'
    validator: (value) => ['single', 'range'].includes(value)
  },
  minDate: {
    type: Date,
    default: null
  },
  maxDate: {
    type: Date,
    default: null
  },
  disablePast: {
    type: Boolean,
    default: false
  },
  initialDate: {
    type: Date,
    default: () => new Date()
  }
})

const emit = defineEmits(['update:modelValue', 'month-change'])

// 内部状态
const currentYear = ref(props.initialDate.getFullYear())
const currentMonth = ref(props.initialDate.getMonth())

// 触摸滑动相关
const touchStartX = ref(0)
const touchCurrentX = ref(0)
const isDragging = ref(false)
const translateX = ref(0)
const isAnimating = ref(false)

// 计算属性
const weekdays = computed(() => ['日', '一', '二', '三', '四', '五', '六'])

const calendarGrid = computed(() => {
  return generateCalendarGrid(currentYear.value, currentMonth.value)
})

const prevCalendarGrid = computed(() => {
  const prevMonth = currentMonth.value === 0 ? 11 : currentMonth.value - 1
  const prevYear = currentMonth.value === 0 ? currentYear.value - 1 : currentYear.value
  return generateCalendarGrid(prevYear, prevMonth)
})

const nextCalendarGrid = computed(() => {
  const nextMonth = currentMonth.value === 11 ? 0 : currentMonth.value + 1
  const nextYear = currentMonth.value === 11 ? currentYear.value + 1 : currentYear.value
  return generateCalendarGrid(nextYear, nextMonth)
})

const gridStyle = computed(() => {
  return {
    transform: `translateX(${translateX.value}px)`,
    transition: isAnimating.value ? 'transform 300ms ease-out' : 'none'
  }
})

const isPrevDisabled = computed(() => {
  if (!props.minDate && !props.disablePast) return false
  
  const today = getToday()
  const minDate = props.disablePast ? today : (props.minDate || today)
  
  const currentFirstDay = new Date(currentYear.value, currentMonth.value, 1)
  const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0)
  
  return prevMonthLastDay < minDate
})

const isNextDisabled = computed(() => {
  if (!props.maxDate) return false
  
  const currentLastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
  return currentLastDay >= props.maxDate
})

// 方法
function prevMonth() {
  if (isPrevDisabled.value || isAnimating.value) return
  
  isAnimating.value = true
  translateX.value = window.innerWidth
  
  setTimeout(() => {
    if (currentMonth.value === 0) {
      currentMonth.value = 11
      currentYear.value--
    } else {
      currentMonth.value--
    }
    translateX.value = 0
    isAnimating.value = false
    emit('month-change', new Date(currentYear.value, currentMonth.value, 1))
  }, 300)
}

function nextMonth() {
  if (isNextDisabled.value || isAnimating.value) return
  
  isAnimating.value = true
  translateX.value = -window.innerWidth
  
  setTimeout(() => {
    if (currentMonth.value === 11) {
      currentMonth.value = 0
      currentYear.value++
    } else {
      currentMonth.value++
    }
    translateX.value = 0
    isAnimating.value = false
    emit('month-change', new Date(currentYear.value, currentMonth.value, 1))
  }, 300)
}

function handleTouchStart(event) {
  if (isAnimating.value) return
  touchStartX.value = event.touches[0].clientX
  touchCurrentX.value = touchStartX.value
  isDragging.value = true
}

function handleTouchMove(event) {
  if (!isDragging.value || isAnimating.value) return
  touchCurrentX.value = event.touches[0].clientX
  translateX.value = touchCurrentX.value - touchStartX.value
}

function handleTouchEnd() {
  if (!isDragging.value) return
  isDragging.value = false
  
  const diff = touchCurrentX.value - touchStartX.value
  const threshold = 50
  
  if (diff > threshold && !isPrevDisabled.value) {
    prevMonth()
  } else if (diff < -threshold && !isNextDisabled.value) {
    nextMonth()
  } else {
    // 回弹动画
    isAnimating.value = true
    setTimeout(() => {
      translateX.value = 0
      isAnimating.value = false
    }, 10)
  }
}

function isDateDisabled(date) {
  if (!date) return true
  
  // 禁用过去日期
  if (props.disablePast && isPast(date)) {
    return true
  }
  
  // 最小日期限制
  if (props.minDate && isBefore(date, props.minDate)) {
    return true
  }
  
  // 最大日期限制
  if (props.maxDate && isBefore(props.maxDate, date)) {
    return true
  }
  
  return false
}

function isSelected(date) {
  if (!date || !props.modelValue) return false
  
  if (props.selectionMode === 'single') {
    return isSameDay(date, props.modelValue)
  }
  
  if (Array.isArray(props.modelValue)) {
    const [start, end] = props.modelValue
    return (start && isSameDay(date, start)) || (end && isSameDay(date, end))
  }
  
  return false
}

function isInRange(date) {
  if (props.selectionMode !== 'range' || !props.modelValue) return false
  
  if (!Array.isArray(props.modelValue)) return false
  
  const [start, end] = props.modelValue
  return start && end && isBetween(date, start, end) && !isSameDay(date, start) && !isSameDay(date, end)
}

function isStartDate(date) {
  if (props.selectionMode !== 'range' || !props.modelValue || !Array.isArray(props.modelValue)) {
    return false
  }
  const [start] = props.modelValue
  return start && isSameDay(date, start)
}

function isEndDate(date) {
  if (props.selectionMode !== 'range' || !props.modelValue || !Array.isArray(props.modelValue)) {
    return false
  }
  const [, end] = props.modelValue
  return end && isSameDay(date, end)
}

function getDayClass(day) {
  const classes = []
  
  if (day.type !== 'current') {
    classes.push('other-month')
  }
  
  if (isDateDisabled(day.date)) {
    classes.push('disabled')
  }
  
  if (isSelected(day.date)) {
    classes.push('selected')
  }
  
  if (isInRange(day.date)) {
    classes.push('in-range')
  }
  
  if (isSameDay(day.date, getToday())) {
    classes.push('today')
  }
  
  return classes
}

function selectDate(date) {
  if (isDateDisabled(date)) return
  
  if (props.selectionMode === 'single') {
    emit('update:modelValue', date)
  } else {
    // 范围选择
    let start = null
    let end = null
    
    if (Array.isArray(props.modelValue)) {
      ;[start, end] = props.modelValue
    }
    
    if (!start || end) {
      // 选择开始日期
      emit('update:modelValue', [date, null])
    } else {
      // 选择结束日期
      if (isBefore(date, start)) {
        // 如果选择的日期早于开始日期，交换它们
        emit('update:modelValue', [date, start])
      } else {
        emit('update:modelValue', [start, date])
      }
    }
  }
}

// 监听初始日期变化
watch(() => props.initialDate, (newDate) => {
  if (newDate) {
    currentYear.value = newDate.getFullYear()
    currentMonth.value = newDate.getMonth()
  }
}, { immediate: true })
</script>

<style scoped>
.calendar-view {
  width: 100%;
  user-select: none;
  -webkit-user-select: none;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.year-month {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.year {
  margin-right: 4px;
}

.month {
  color: #1890ff;
}

.nav-buttons {
  display: flex;
  gap: 8px;
}

.nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background-color: #f5f5f5;
  cursor: pointer;
  transition: background-color 0.2s;
}

.nav-btn:hover:not(:disabled) {
  background-color: #e8e8e8;
}

.nav-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.nav-btn svg {
  fill: #666;
}

.weekdays {
  display: flex;
  padding: 0 8px;
  margin-bottom: 4px;
}

.weekday {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #999;
  padding: 8px 0;
}

.weekday.weekend {
  color: #ff4d4f;
}

.calendar-grid {
  display: flex;
  width: 300%;
  overflow: hidden;
}

.month-panel {
  flex: 1;
  width: 100%;
}

.week-row {
  display: flex;
  padding: 0 8px;
}

.day-cell {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  height: 48px;
  padding: 4px 0;
  cursor: pointer;
  transition: background-color 0.2s;
  border-radius: 8px;
}

.day-cell:not(.disabled):not(.other-month):hover {
  background-color: #f0f7ff;
}

.day-cell.other-month {
  color: #d9d9d9;
  pointer-events: none;
}

.day-cell.disabled {
  color: #d9d9d9;
  cursor: not-allowed;
  pointer-events: none;
}

.day-number {
  font-size: 15px;
  position: relative;
  z-index: 2;
  transition: color 0.2s, transform 0.2s;
}

.day-cell.selected .day-number {
  color: white;
  font-weight: 600;
  transform: scale(1.1);
}

.day-cell.selected {
  background-color: #1890ff !important;
}

.day-cell.today:not(.selected) .day-number {
  color: #1890ff;
  font-weight: 600;
}

.day-cell.in-range {
  background-color: #e6f7ff !important;
  border-radius: 0;
}

.day-cell.in-range:first-child,
.day-cell.in-range:last-child {
  border-radius: 8px;
}

/* 范围选择的标记 */
.range-start-marker,
.range-end-marker {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  background-color: #e6f7ff;
  z-index: 1;
}

.range-start-marker {
  right: 0;
  border-radius: 0 8px 8px 0;
}

.range-end-marker {
  left: 0;
  border-radius: 8px 0 0 8px;
}

/* 点击动画 */
.day-cell:not(.disabled):not(.other-month):active .day-number {
  transform: scale(0.95);
}
</style>
