<template>
  <div class="date-picker">
    <!-- 触发按钮 -->
    <div 
      class="picker-trigger"
      :class="{ 'has-value': hasValue, 'focused': isOpen }"
      @click="togglePicker"
    >
      <svg class="calendar-icon" viewBox="0 0 24 24" width="20" height="20">
        <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/>
      </svg>
      <input 
        type="text"
        class="picker-input"
        :placeholder="placeholder"
        :value="displayValue"
        readonly
        style="pointer-events: none;"
      />
      <svg 
        v-if="hasValue"
        class="clear-icon"
        viewBox="0 0 24 24" 
        width="18" 
        height="18"
        @click.stop="clearSelection"
      >
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
      <svg 
        class="arrow-icon"
        :class="{ 'rotated': isOpen }"
        viewBox="0 0 24 24" 
        width="18" 
        height="18"
      >
        <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/>
      </svg>
    </div>

    <!-- 蒙版 -->
    <Transition name="fade">
      <div 
        v-if="isOpen" 
        class="picker-mask"
        @click="closePicker"
      ></div>
    </Transition>

    <!-- 弹窗 -->
    <Transition name="slide-up">
      <div v-if="isOpen" class="picker-popup">
        <!-- 弹窗头部 -->
        <div class="popup-header">
          <div class="popup-title">{{ selectionMode === 'single' ? '选择日期' : '选择日期范围' }}</div>
          
          <!-- 模式切换 -->
          <div class="mode-switcher">
            <button 
              class="mode-btn"
              :class="{ 'active': selectionMode === 'single' }"
              @click="switchMode('single')"
            >
              单选
            </button>
            <button 
              class="mode-btn"
              :class="{ 'active': selectionMode === 'range' }"
              @click="switchMode('range')"
            >
              范围
            </button>
          </div>
        </div>

        <!-- 已选择的日期显示（范围模式） -->
        <div v-if="selectionMode === 'range'" class="selected-range-display">
          <div class="range-item start">
            <span class="range-label">开始日期</span>
            <span class="range-value">{{ startDateDisplay }}</span>
          </div>
          <div class="range-separator">
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z"/>
            </svg>
          </div>
          <div class="range-item end">
            <span class="range-label">结束日期</span>
            <span class="range-value">{{ endDateDisplay }}</span>
          </div>
        </div>

        <!-- 日历视图 -->
        <div class="calendar-container">
          <CalendarView
            v-model="internalValue"
            :selectionMode="selectionMode"
            :disablePast="disablePast"
            :minDate="minDate"
            :maxDate="maxDate"
            :initialDate="initialDate"
          />
        </div>

        <!-- 底部按钮 -->
        <div class="popup-footer">
          <button class="footer-btn cancel-btn" @click="closePicker">
            取消
          </button>
          <button class="footer-btn confirm-btn" @click="confirmSelection">
            确定
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import CalendarView from './CalendarView.vue'
import { formatDate, getToday } from '../utils/date.js'

const props = defineProps({
  modelValue: {
    type: [Date, Array, String],
    default: null
  },
  selectionMode: {
    type: String,
    default: 'single', // 'single' | 'range'
    validator: (value) => ['single', 'range'].includes(value)
  },
  dateFormat: {
    type: String,
    default: 'YYYY-MM-DD',
    validator: (value) => ['YYYY-MM-DD', 'MM-DD-YYYY'].includes(value)
  },
  placeholder: {
    type: String,
    default: '请选择日期'
  },
  disablePast: {
    type: Boolean,
    default: false
  },
  minDate: {
    type: Date,
    default: null
  },
  maxDate: {
    type: Date,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'change', 'confirm', 'cancel'])

// 内部状态
const isOpen = ref(false)
const internalValue = ref(null)
const internalMode = ref(props.selectionMode)

// 计算初始日期
const initialDate = computed(() => {
  if (props.modelValue) {
    if (Array.isArray(props.modelValue) && props.modelValue[0]) {
      return props.modelValue[0]
    }
    if (props.modelValue instanceof Date) {
      return props.modelValue
    }
  }
  return getToday()
})

// 显示值
const displayValue = computed(() => {
  if (!internalValue.value) return ''
  
  if (internalMode.value === 'single') {
    if (internalValue.value instanceof Date) {
      return formatDate(internalValue.value, props.dateFormat)
    }
  } else {
    if (Array.isArray(internalValue.value)) {
      const [start, end] = internalValue.value
      if (start && end) {
        return `${formatDate(start, props.dateFormat)} 至 ${formatDate(end, props.dateFormat)}`
      }
      if (start) {
        return formatDate(start, props.dateFormat)
      }
    }
  }
  
  return ''
})

const hasValue = computed(() => {
  if (!internalValue.value) return false
  
  if (internalMode.value === 'single') {
    return internalValue.value instanceof Date
  } else {
    return Array.isArray(internalValue.value) && (
      (internalValue.value[0] instanceof Date) ||
      (internalValue.value[1] instanceof Date)
    )
  }
})

// 范围选择显示
const startDateDisplay = computed(() => {
  if (internalMode.value !== 'range' || !Array.isArray(internalValue.value)) {
    return '请选择'
  }
  const [start] = internalValue.value
  return start ? formatDate(start, props.dateFormat) : '请选择'
})

const endDateDisplay = computed(() => {
  if (internalMode.value !== 'range' || !Array.isArray(internalValue.value)) {
    return '请选择'
  }
  const [, end] = internalValue.value
  return end ? formatDate(end, props.dateFormat) : '请选择'
})

// 方法
function togglePicker() {
  if (isOpen.value) {
    closePicker()
  } else {
    openPicker()
  }
}

function openPicker() {
  // 打开时同步外部值到内部值
  syncExternalToInternal()
  isOpen.value = true
}

function closePicker() {
  isOpen.value = false
  emit('cancel')
}

function syncExternalToInternal() {
  if (props.modelValue) {
    // 如果是字符串，尝试解析为日期
    if (typeof props.modelValue === 'string') {
      if (props.selectionMode === 'single') {
        // 尝试解析单个日期
        internalValue.value = parseDateString(props.modelValue)
      } else {
        // 尝试解析范围
        const parts = props.modelValue.split(/\s*至\s*|\s*-\s*/)
        if (parts.length >= 2) {
          internalValue.value = [
            parseDateString(parts[0]),
            parseDateString(parts[1])
          ]
        } else {
          internalValue.value = [parseDateString(parts[0]), null]
        }
      }
    } else {
      // 直接赋值
      if (props.selectionMode === 'single' && props.modelValue instanceof Date) {
        internalValue.value = new Date(props.modelValue)
      } else if (props.selectionMode === 'range' && Array.isArray(props.modelValue)) {
        internalValue.value = props.modelValue.map(d => d ? new Date(d) : null)
      }
    }
  } else {
    internalValue.value = internalMode.value === 'range' ? [null, null] : null
  }
  
  internalMode.value = props.selectionMode
}

function parseDateString(dateStr) {
  if (!dateStr) return null
  
  // 尝试解析为日期
  let year, month, day
  
  if (props.dateFormat === 'MM-DD-YYYY') {
    const parts = dateStr.split('-')
    if (parts.length === 3) {
      month = parseInt(parts[0], 10) - 1
      day = parseInt(parts[1], 10)
      year = parseInt(parts[2], 10)
    }
  } else {
    const parts = dateStr.split('-')
    if (parts.length === 3) {
      year = parseInt(parts[0], 10)
      month = parseInt(parts[1], 10) - 1
      day = parseInt(parts[2], 10)
    }
  }
  
  if (year !== undefined && month !== undefined && day !== undefined) {
    const date = new Date(year, month, day)
    if (!isNaN(date.getTime())) {
      return date
    }
  }
  
  return null
}

function switchMode(mode) {
  if (internalMode.value === mode) return
  
  internalMode.value = mode
  
  // 切换模式时重置选择
  if (mode === 'single') {
    if (Array.isArray(internalValue.value)) {
      internalValue.value = internalValue.value[0] || null
    }
  } else {
    if (internalValue.value instanceof Date) {
      internalValue.value = [internalValue.value, null]
    } else {
      internalValue.value = [null, null]
    }
  }
}

function clearSelection() {
  internalValue.value = internalMode.value === 'range' ? [null, null] : null
  emit('update:modelValue', null)
  emit('change', null)
}

function confirmSelection() {
  let valueToEmit = internalValue.value
  
  // 如果是范围选择且只有开始日期，清空（或者保留开始日期？根据需求）
  // 这里我们保留已选择的部分
  if (internalMode.value === 'range' && Array.isArray(valueToEmit)) {
    // 可以根据需求决定是否要求必须选择完整范围
  }
  
  emit('update:modelValue', valueToEmit)
  emit('change', valueToEmit)
  emit('confirm', valueToEmit)
  isOpen.value = false
}

// 监听外部值变化
watch(() => props.modelValue, (newValue) => {
  if (!isOpen.value) {
    syncExternalToInternal()
  }
}, { immediate: true })

// 监听模式变化
watch(() => props.selectionMode, (newMode) => {
  if (!isOpen.value) {
    internalMode.value = newMode
  }
}, { immediate: true })
</script>

<style scoped>
.date-picker {
  position: relative;
  width: 100%;
}

/* 触发按钮 */
.picker-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.picker-trigger:hover {
  border-color: #40a9ff;
}

.picker-trigger.focused {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.picker-trigger.has-value .picker-input {
  color: #333;
}

.calendar-icon,
.clear-icon,
.arrow-icon {
  flex-shrink: 0;
  fill: #999;
  transition: fill 0.2s;
}

.picker-trigger:hover .calendar-icon,
.picker-trigger.focused .calendar-icon {
  fill: #1890ff;
}

.clear-icon {
  cursor: pointer;
}

.clear-icon:hover {
  fill: #ff4d4f;
}

.arrow-icon {
  transition: transform 0.3s, fill 0.2s;
}

.arrow-icon.rotated {
  transform: rotate(180deg);
}

.picker-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 15px;
  color: #bfbfbf;
  background: transparent;
  cursor: pointer;
}

/* 蒙版 */
.picker-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

/* 弹窗 */
.picker-popup {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #fff;
  border-radius: 16px 16px 0 0;
  z-index: 1001;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.popup-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.mode-switcher {
  display: flex;
  background-color: #f5f5f5;
  border-radius: 6px;
  padding: 2px;
}

.mode-btn {
  padding: 6px 12px;
  font-size: 13px;
  border: none;
  background: transparent;
  color: #666;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-btn.active {
  background-color: #fff;
  color: #1890ff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* 已选择的日期显示 */
.selected-range-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.range-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.range-item.start {
  padding-right: 12px;
}

.range-item.end {
  padding-left: 12px;
}

.range-label {
  font-size: 12px;
  color: #999;
}

.range-value {
  font-size: 15px;
  font-weight: 500;
  color: #1890ff;
}

.range-separator {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  fill: #d9d9d9;
  padding: 0 8px;
}

/* 日历容器 */
.calendar-container {
  flex: 1;
  overflow: hidden;
  padding: 8px 0;
}

/* 底部按钮 */
.popup-footer {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
}

.footer-btn {
  flex: 1;
  height: 44px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #666;
}

.cancel-btn:hover {
  background-color: #e8e8e8;
}

.confirm-btn {
  background-color: #1890ff;
  color: #fff;
}

.confirm-btn:hover {
  background-color: #40a9ff;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}
</style>
