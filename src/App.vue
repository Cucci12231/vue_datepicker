<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">Vue3 日期选择器</h1>
      <p class="app-subtitle">H5移动端日期选择组件</p>
    </header>

    <main class="app-main">
      <!-- 基础单日期选择 -->
      <section class="demo-section">
        <h2 class="section-title">1. 基础单日期选择</h2>
        <p class="section-desc">点击选择单个日期，选择后实时回显</p>
        
        <div class="demo-item">
          <label class="demo-label">选择日期：</label>
          <DatePicker
            v-model="singleDate"
            selectionMode="single"
            placeholder="请选择日期"
            @change="onSingleChange"
            @confirm="onConfirm"
            @cancel="onCancel"
          />
          <div class="demo-result" v-if="singleDate">
            已选择：{{ formatDate(singleDate) }}
          </div>
        </div>
      </section>

      <!-- 日期范围选择 -->
      <section class="demo-section">
        <h2 class="section-title">2. 日期范围选择</h2>
        <p class="section-desc">选择开始日期和结束日期，自动校验结束日期不能早于开始日期</p>
        
        <div class="demo-item">
          <label class="demo-label">选择日期范围：</label>
          <DatePicker
            v-model="rangeDate"
            selectionMode="range"
            placeholder="请选择日期范围"
            @change="onRangeChange"
          />
          <div class="demo-result" v-if="rangeDate && rangeDate[0]">
            已选择：{{ rangeDate[0] ? formatDate(rangeDate[0]) : '' }}
            <span v-if="rangeDate[1]"> 至 {{ formatDate(rangeDate[1]) }}</span>
          </div>
        </div>
      </section>

      <!-- 禁用过去日期 -->
      <section class="demo-section">
        <h2 class="section-title">3. 禁用过去日期</h2>
        <p class="section-desc">只能选择今天或未来的日期</p>
        
        <div class="demo-item">
          <label class="demo-label">选择日期（禁用过去）：</label>
          <DatePicker
            v-model="futureDate"
            selectionMode="single"
            placeholder="请选择未来日期"
            :disablePast="true"
          />
          <div class="demo-result" v-if="futureDate">
            已选择：{{ formatDate(futureDate) }}
          </div>
        </div>
      </section>

      <!-- 自定义日期格式 -->
      <section class="demo-section">
        <h2 class="section-title">4. 自定义日期格式</h2>
        <p class="section-desc">支持 YYYY-MM-DD 和 MM-DD-YYYY 两种格式</p>
        
        <div class="demo-item">
          <label class="demo-label">格式 MM-DD-YYYY：</label>
          <DatePicker
            v-model="customFormatDate"
            selectionMode="single"
            dateFormat="MM-DD-YYYY"
            placeholder="MM-DD-YYYY 格式"
          />
          <div class="demo-result" v-if="customFormatDate">
            已选择：{{ formatDateCustom(customFormatDate, 'MM-DD-YYYY') }}
          </div>
        </div>
      </section>

      <!-- 自定义placeholder -->
      <section class="demo-section">
        <h2 class="section-title">5. 自定义占位符</h2>
        <p class="section-desc">可自定义输入框的 placeholder 文本</p>
        
        <div class="demo-item">
          <label class="demo-label">选择生日：</label>
          <DatePicker
            v-model="birthday"
            selectionMode="single"
            placeholder="请选择您的生日"
          />
        </div>
      </section>

      <!-- 日期范围限制 -->
      <section class="demo-section">
        <h2 class="section-title">6. 日期范围限制</h2>
        <p class="section-desc">限制只能选择指定范围内的日期</p>
        
        <div class="demo-item">
          <label class="demo-label">本月内选择：</label>
          <DatePicker
            v-model="limitedDate"
            selectionMode="single"
            placeholder="只能选择本月日期"
            :minDate="minDate"
            :maxDate="maxDate"
          />
        </div>
      </section>

      <!-- 功能特性说明 -->
      <section class="demo-section features-section">
        <h2 class="section-title">组件特性</h2>
        <div class="features-grid">
          <div class="feature-item">
            <div class="feature-icon">📅</div>
            <div class="feature-title">单日期选择</div>
            <div class="feature-desc">点击选择单个日期，实时回显</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">📆</div>
            <div class="feature-title">范围选择</div>
            <div class="feature-desc">支持开始-结束日期范围选择</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">👆</div>
            <div class="feature-title">滑动切换</div>
            <div class="feature-desc">左右滑动手势切换月份，300ms平滑过渡</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">✨</div>
            <div class="feature-title">动画效果</div>
            <div class="feature-desc">点击动画、淡入淡出、滑动过渡</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">✋</div>
            <div class="feature-title">防误触</div>
            <div class="feature-desc">大尺寸点击区域，适配手指点击</div>
          </div>
          <div class="feature-item">
            <div class="feature-icon">🔧</div>
            <div class="feature-title">高度可配</div>
            <div class="feature-desc">日期格式、占位符、禁用日期等</div>
          </div>
        </div>
      </section>
    </main>

    <footer class="app-footer">
      <p>Vue3 H5 日期选择器组件 v1.0.0</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import DatePicker from './components/DatePicker.vue'
import { formatDate } from './utils/date.js'

// 数据
const singleDate = ref(null)
const rangeDate = ref([null, null])
const futureDate = ref(null)
const customFormatDate = ref(null)
const birthday = ref(null)
const limitedDate = ref(null)

// 计算本月的开始和结束日期
const minDate = computed(() => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), 1)
})

const maxDate = computed(() => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + 1, 0)
})

// 方法
function formatDateCustom(date, format) {
  return formatDate(date, format)
}

function onSingleChange(value) {
  console.log('单日期选择变化:', value)
}

function onRangeChange(value) {
  console.log('日期范围变化:', value)
}

function onConfirm(value) {
  console.log('确认选择:', value)
}

function onCancel() {
  console.log('取消选择')
}
</script>

<style scoped>
.app {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.app-header {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  padding: 24px 20px;
  color: #fff;
  text-align: center;
}

.app-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.app-subtitle {
  font-size: 14px;
  opacity: 0.85;
}

.app-main {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.demo-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 17px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.section-desc {
  font-size: 13px;
  color: #999;
  margin-bottom: 16px;
  line-height: 1.5;
}

.demo-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.demo-label {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.demo-result {
  font-size: 14px;
  color: #1890ff;
  padding: 12px;
  background-color: #e6f7ff;
  border-radius: 8px;
  border: 1px solid #91d5ff;
}

/* 功能特性 */
.features-section {
  background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.feature-item {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.feature-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.feature-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.feature-desc {
  font-size: 12px;
  color: #999;
  line-height: 1.4;
}

.app-footer {
  padding: 20px;
  text-align: center;
  color: #999;
  font-size: 12px;
}

/* 响应式适配 */
@media (min-width: 768px) {
  .features-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
