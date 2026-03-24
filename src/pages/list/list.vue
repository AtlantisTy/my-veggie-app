<template>
  <view class="page-container">

    <!-- 1. 顶部导航栏 (固定) -->
    <view class="sticky-header">
      <view class="header-title">
        <text class="city-tag">{{ currentUser.city }}</text>
        <text class="main-title">应季食材大全</text>
      </view>

      <!-- 分类切换器 -->
      <view class="tab-bar">
        <view
            v-for="(tab, index) in tabs"
            :key="index"
            class="tab-item"
            :class="{ active: currentTab === index }"
            @click="switchTab(index)"
        >
          <text class="tab-text">{{ tab.name }}</text>
          <view class="tab-dot" v-if="tab.count > 0">{{ tab.count }}</view>
        </view>
      </view>
    </view>

    <!-- 2. 内容区域 (根据 Tab 切换) -->
    <scroll-view scroll-y class="content-scroll" enable-flex>

      <!-- 场景 A: 当地人正在吃 (热销榜) -->
      <view v-if="currentTab === 0" class="list-section">
        <view class="section-desc">🔥 基于本地气温与销量实时推荐</view>
        <view class="food-list-vertical">
          <view
              v-for="(item, index) in localHotList"
              :key="index"
              class="food-row-card"
              @click="showFoodDetail(item)"
          >
            <view class="rank-badge" v-if="index < 3">TOP {{ index + 1 }}</view>
            <image :src="item.image" class="row-img" mode="aspectFill"></image>
            <view class="row-info">
              <text class="row-name">{{ item.name }}</text>
              <text class="row-reason">{{ item.reason }}</text>
              <text class="row-tags">本地产 · 正当季</text>
            </view>
            <view class="row-action">
              <u-icon name="arrow-right" color="#ccc" size="24"></u-icon>
            </view>
          </view>
        </view>
      </view>

      <!-- 场景 B: 所有应季蔬菜 -->
      <view v-if="currentTab === 1" class="list-section">
        <view class="section-desc">🥬 共 {{ vegetables.length }} 种时令蔬菜</view>
        <view class="food-grid-large">
          <view
              v-for="(item, index) in vegetables"
              :key="index"
              class="food-card-lg"
              @click="showFoodDetail(item)"
          >
            <image :src="item.image" class="card-img" mode="aspectFill"></image>
            <view class="card-overlay">
              <text class="card-name">{{ item.name }}</text>
              <text class="card-price">¥{{ item.price }}/斤</text>
              <view class="card-tag" v-if="item.isLocal">本地产</view>
            </view>
          </view>
        </view>
      </view>

      <!-- 场景 C: 所有应季水果 -->
      <view v-if="currentTab === 2" class="list-section">
        <view class="section-desc">🍎 共 {{ fruits.length }} 种时令水果</view>
        <view class="food-grid-large">
          <view
              v-for="(item, index) in fruits"
              :key="index"
              class="food-card-lg"
              @click="showFoodDetail(item)"
          >
            <image :src="item.image" class="card-img" mode="aspectFill"></image>
            <view class="card-overlay">
              <text class="card-name">{{ item.name }}</text>
              <text class="card-price">¥{{ item.price }}/斤</text>
              <view class="card-tag sweet">甜度{{ item.sweetLevel }}</view>
            </view>
          </view>
        </view>
      </view>

      <view style="height: 100rpx;"></view>
    </scroll-view>

    <!-- 复用首页的半屏弹窗组件 (逻辑相同) -->
    <u-popup v-model="showDetail" mode="bottom" :round="24" :safeAreaInsetBottom="true">
      <view v-if="currentFood" class="detail-panel">
        <view class="detail-header">
          <image :src="currentFood.image" class="detail-img"></image>
          <view class="detail-info">
            <text class="detail-name">{{ currentFood.name }}</text>
            <text class="detail-season">{{ currentFood.seasonInfo || '当令食材' }}</text>
          </view>
        </view>
        <view class="detail-content">
          <view class="info-row">
            <text class="label">本地均价</text>
            <text class="value">¥{{ currentFood.price }} / 500g</text>
          </view>
          <view class="info-row">
            <text class="label">最佳吃法</text>
            <text class="value">{{ currentFood.cookingTip || '清炒/生食' }}</text>
          </view>
          <view class="info-row">
            <text class="label">营养亮点</text>
            <text class="value">{{ currentFood.nutrition || '丰富维生素' }}</text>
          </view>
        </view>
        <view class="action-bar">
          <button class="copy-btn" @click="copyName">复制名称去搜索</button>
          <button class="close-btn" @click="showDetail = false">关闭</button>
        </view>
      </view>
    </u-popup>

  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app';
import { API, request } from '@/config/api'

// --- 类型定义 ---
interface VeggieFruit {
  id: number
  name: string
  type: string
  price: number
  isLocal: boolean
  seasonInfo: string
  seasonStart: number
  seasonEnd: number
  cookingTip: string
  nutrition: string
  sweetLevel: string | null
  image: string
  createTime: string
  updateTime: string
  deleted: number
}

interface CityRecommendation {
  id: number
  cityName: string
  veggieFruitId: number
  reason: string
  sortOrder: number
  createTime: string
  updateTime: string
  deleted: number
}

// --- 状态数据 ---
const currentUser = reactive({ city: '上海' })
const loading = ref(false)

// 所有果蔬数据（用于根据ID查找）
const allVeggieFruits = ref<VeggieFruit[]>([])

// 本地人都在吃 (Top 热点) - 关联后的完整数据
const localHotList = ref<(CityRecommendation & VeggieFruit)[]>([])

// 应季蔬菜数据
const vegetables = ref<VeggieFruit[]>([])

// 应季水果数据
const fruits = ref<VeggieFruit[]>([])

// --- 状态逻辑 ---
const tabs = ref([
  { name: ' 本地都在吃', count: 0 },
  { name: '应季蔬菜', count: 0 },
  { name: '应季水果', count: 0 }
])

const currentTab = ref(0)
const showDetail = ref(false)
const currentFood = ref<VeggieFruit | null>(null)

// 根据ID查找果蔬详情
const findVeggieFruitById = (id: number): VeggieFruit | undefined => {
  return allVeggieFruits.value.find(item => item.id === id)
}

// 更新Tab数量
const updateTabCounts = () => {
  tabs.value[0].count = localHotList.value.length
  tabs.value[1].count = vegetables.value.length
  tabs.value[2].count = fruits.value.length
}

// 获取应季蔬菜列表
const fetchVegetables = async () => {
  try {
    const data = await request<VeggieFruit[]>(API.VEGETABLES)
    vegetables.value = data
    allVeggieFruits.value.push(...data)
  } catch (error) {
    console.error('获取蔬菜列表失败:', error)
  }
}

// 获取应季水果列表
const fetchFruits = async () => {
  try {
    const data = await request<VeggieFruit[]>(API.FRUITS)
    fruits.value = data
    allVeggieFruits.value.push(...data)
  } catch (error) {
    console.error('获取水果列表失败:', error)
  }
}

// 获取城市推荐列表
const fetchCityRecommendations = async () => {
  try {
    const data = await request<CityRecommendation[]>(
      `${API.CITY_RECOMMENDATIONS}?cityName=${encodeURIComponent(currentUser.city)}`
    )
    // 将推荐数据与果蔬详情关联
    localHotList.value = data.map(rec => {
      const veggieFruit = findVeggieFruitById(rec.veggieFruitId)
      return {
        ...rec,
        ...veggieFruit
      } as CityRecommendation & VeggieFruit
    }).filter(item => item.id) // 过滤掉找不到对应果蔬的推荐
  } catch (error) {
    console.error('获取城市推荐失败:', error)
  }
}

// 加载所有数据
const loadAllData = async () => {
  loading.value = true
  // 先加载蔬菜、水果数据
  await Promise.all([
    fetchVegetables(),
    fetchFruits()
  ])
  // 再加载城市推荐（依赖果蔬数据）
  await fetchCityRecommendations()
  // 更新Tab数量
  updateTabCounts()
  loading.value = false
}

onLoad((options?: Record<string, string>) => {
  if (options?.tab) {
    currentTab.value = parseInt(options.tab)
  }
  // 页面加载时获取数据
  loadAllData()
})

const switchTab = (index: number) => {
  currentTab.value = index
  // 滚动回顶部
  uni.pageScrollTo({ scrollTop: 0, duration: 0 })
}

const showFoodDetail = (item: VeggieFruit) => {
  currentFood.value = item
  showDetail.value = true
}

const copyName = () => {
  if (!currentFood.value) return
  const foodName = currentFood.value.name
  uni.setClipboardData({
    data: foodName,
    success: () => {
      uni.showToast({ title: '已复制，去APP搜索', icon: 'success' })
      showDetail.value = false
    }
  })
}
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #F5F7FA;
  display: flex;
  flex-direction: column;
}

/* 1. 固定头部 */
.sticky-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  padding: 20rpx 24rpx;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);

  .header-title {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 20rpx;

    .city-tag {
      background: #2D5A27;
      color: #fff;
      font-size: 20rpx;
      padding: 4rpx 12rpx;
      border-radius: 8rpx;
      font-weight: 600;
    }

    .main-title {
      font-size: 36rpx;
      font-weight: 800;
      color: #333;
    }
  }

  .tab-bar {
    display: flex;
    gap: 20rpx;
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 10rpx;

    .tab-item {
      position: relative;
      padding: 10rpx 20rpx;
      font-size: 30rpx;
      color: #666;
      font-weight: 600;
      transition: all 0.3s;

      &.active {
        color: #2D5A27;
        font-weight: 800;

        &::after {
          content: '';
          position: absolute;
          bottom: -11rpx;
          left: 50%;
          transform: translateX(-50%);
          width: 40rpx;
          height: 6rpx;
          background: #2D5A27;
          border-radius: 4rpx;
        }
      }

      .tab-dot {
        position: absolute;
        top: -5rpx;
        right: -10rpx;
        background: #FF6B35;
        color: #fff;
        font-size: 18rpx;
        padding: 2rpx 8rpx;
        border-radius: 20rpx;
        font-weight: 700;
      }
    }
  }
}

/* 2. 内容区域 */
.content-scroll {
  flex: 1;
  padding: 20rpx 24rpx;

  .section-desc {
    font-size: 26rpx;
    color: #999;
    margin-bottom: 20rpx;
    font-style: italic;
  }

  /* 热销榜样式 (横向大卡片) */
  .food-list-vertical {
    display: flex;
    flex-direction: column;
    gap: 20rpx;

    .food-row-card {
      display: flex;
      align-items: center;
      background: #fff;
      padding: 20rpx;
      border-radius: 16rpx;
      box-shadow: 0 4px 10px rgba(0,0,0,0.03);
      position: relative;

      .rank-badge {
        position: absolute;
        top: -10rpx;
        left: -10rpx;
        background: #FF6B35;
        color: #fff;
        font-size: 20rpx;
        font-weight: 800;
        padding: 6rpx 16rpx;
        border-radius: 20rpx;
        box-shadow: 0 4px 8px rgba(255, 107, 53, 0.3);
      }

      .row-img {
        width: 140rpx;
        height: 140rpx;
        border-radius: 12rpx;
        margin-right: 20rpx;
        flex-shrink: 0;
      }

      .row-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8rpx;

        .row-name {
          font-size: 32rpx;
          font-weight: 800;
          color: #333;
        }
        .row-reason {
          font-size: 26rpx;
          color: #666;
        }
        .row-tags {
          font-size: 22rpx;
          color: #2D5A27;
          background: #E8F5E9;
          align-self: flex-start;
          padding: 4rpx 10rpx;
          border-radius: 6rpx;
        }
      }

      .row-action {
        padding: 10rpx;
      }
    }
  }

  /* 大全网格样式 (2列大卡片) */
  .food-grid-large {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;

    .food-card-lg {
      position: relative;
      background: #fff;
      border-radius: 16rpx;
      overflow: hidden;
      box-shadow: 0 4px 10px rgba(0,0,0,0.03);
      aspect-ratio: 3/4; /* 竖长方形 */

      .card-img {
        width: 100%;
        height: 100%;
      }

      .card-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        padding: 20rpx;
        background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
        color: #fff;
        display: flex;
        flex-direction: column;
        gap: 6rpx;

        .card-name {
          font-size: 30rpx;
          font-weight: 700;
        }
        .card-price {
          font-size: 26rpx;
          color: #FFD700;
          font-weight: 600;
        }
        .card-tag {
          position: absolute;
          top: 10rpx;
          right: 10rpx;
          background: rgba(255,255,255,0.9);
          color: #333;
          font-size: 20rpx;
          padding: 4rpx 10rpx;
          border-radius: 8rpx;
          font-weight: 600;

          &.sweet {
            background: rgba(255, 107, 53, 0.9);
            color: #fff;
          }
        }
      }
    }
  }
}

/* 弹窗简化版样式 */
.detail-panel { padding: 30rpx; }
.detail-header { display: flex; gap: 20rpx; margin-bottom: 20rpx; }
.detail-img { width: 140rpx; height: 140rpx; border-radius: 12rpx; }
.detail-info { display: flex; flex-direction: column; justify-content: center; }
.detail-name { font-size: 34rpx; font-weight: 800; color: #333; }
.detail-season { font-size: 24rpx; color: #2D5A27; background: #E8F5E9; padding: 4rpx 10rpx; border-radius: 6rpx; align-self: flex-start; margin-top: 8rpx;}
.detail-content { margin-bottom: 20rpx; }
.info-row { display: flex; justify-content: space-between; padding: 12rpx 0; border-bottom: 1px solid #f5f5f5; }
.label { color: #666; font-size: 26rpx; }
.value { color: #333; font-weight: 600; font-size: 26rpx; }
.action-bar { display: flex; flex-direction: column; gap: 15rpx; }
.copy-btn { background: #2D5A27; color: #fff; border-radius: 40rpx; height: 80rpx; font-size: 28rpx; border: none; }
.close-btn { background: #f5f5f5; color: #666; border-radius: 40rpx; height: 80rpx; font-size: 28rpx; border: none; }
</style>