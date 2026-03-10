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
import { ref, reactive, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app';

// --- 数据准备 (实际开发可从首页通过 onLoad 参数传递，或再次请求 API) ---

onLoad((options) => {
  if (options.tab) {
    currentTab.value = parseInt(options.tab)
  }
})

// 为了演示方便，这里直接复用之前的数据结构，实际项目中建议放在全局 store 或单独的文件中
const currentUser = reactive({ city: '上海' })

const localHotList = ref([
  { name: '草头', reason: '酒香草头正嫩', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=200', id: 1 },
  { name: '蒜薹', reason: '蒜薹炒腊肉', image: 'https://copyright.bdstatic.com/vcg/creative/252949a84509212b11489c19d61ffdfe.jpg@wm_1,k_cGljX2JqaHdhdGVyLmpwZw==?q=80&w=200', id: 2 },
  { name: '草莓', reason: '南汇草莓红了', image: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=200', id: 3 },
  { name: '胡萝卜', reason: '清明前最鲜', image: 'https://plus.unsplash.com/premium_photo-1664527308326-e6e1c54db9ee?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8JUU4JTgzJUExJUU4JTkwJTlEJUU1JThEJTlDfGVufDB8fDB8fHww?q=80&w=200', id: 4 },
  { name: '白菜', reason: '营养又好吃', image: 'https://plus.unsplash.com/premium_photo-1702489575687-204529449d94?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Q2FiYmFnZXxlbnwwfHwwfHx8MA%3D%3D?q=80&w=200', id: 5 },
])

const vegetables = ref([
  { name: '春笋', price: 9.8, isLocal: true, seasonInfo: '春季限定', cookingTip: '油焖、炖肉', nutrition: '高纤维、低脂', image: 'https://images.unsplash.com/photo-1691053803737-7fbe52f5d70e?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?q=80&w=300' },
  { name: '菠菜', price: 4.5, isLocal: true, seasonInfo: '春菠最甜', cookingTip: '凉拌、做汤', nutrition: '补铁、维生素K', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=300' },
  { name: '草头', price: 12.0, isLocal: true, seasonInfo: '时令野菜', cookingTip: '酒炒、圈子', nutrition: '清热解毒', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=300' },
  { name: '胡萝卜', price: 8.0, isLocal: false, seasonInfo: '清明前', cookingTip: '馄饨、炒蛋', nutrition: '明目、降压', image: 'https://plus.unsplash.com/premium_photo-1724849305142-498abc1f7b89?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8JUU4JTgzJUExJUU4JTkwJTlEJUU1JThEJTlDfGVufDB8fDB8fHww?q=80&w=200' },
  { name: '芦笋', price: 15.0, isLocal: false, seasonInfo: '春季嫩芽', cookingTip: '清炒、烤制', nutrition: '抗癌、高蛋白', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=300' },
  { name: '蚕豆', price: 6.5, isLocal: true, seasonInfo: '本地上市', cookingTip: '葱油、煮饭', nutrition: '健脑、补钙', image: 'https://images.unsplash.com/photo-1605402966404-ec40b9bd5009?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8QnJvYWQlMjBiZWFuc3xlbnwwfHwwfHx8MA%3D%3D?q=80&w=300' },
])

const fruits = ref([
  { name: '草莓', price: 18.8, sweetLevel: '⭐⭐⭐⭐', seasonInfo: '甜度巅峰', cookingTip: '直接吃、做酱', nutrition: '维C之王', image: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=300' },
  { name: '圣女果', price: 6.8, sweetLevel: '⭐⭐⭐', seasonInfo: '四季常供', cookingTip: '沙拉、零食', nutrition: '番茄红素', image: 'https://images.unsplash.com/photo-1570543375343-63fe3d67761b?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Q2hlcnJ5JTIwVG9tYXRvZXN8ZW58MHx8MHx8fDA%3D?q=80&w=300' },
  { name: '枇杷', price: 22.0, sweetLevel: '⭐⭐⭐⭐', seasonInfo: '早春第一果', cookingTip: '直接吃、熬膏', nutrition: '润肺止咳', image: 'https://images.unsplash.com/photo-1756670969537-7d3d521d9128?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8TG9xdWF0fGVufDB8fDB8fHww?q=80&w=300' },
  { name: '菠萝', price: 9.9, sweetLevel: '⭐⭐⭐⭐⭐', seasonInfo: '香气浓郁', cookingTip: '盐水泡、炒菜', nutrition: '助消化', image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?q=80&w=300' },
  { name: '桑葚', price: 15.0, sweetLevel: '⭐⭐⭐', seasonInfo: '短暂上市', cookingTip: '直接吃、泡酒', nutrition: '花青素', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=300' },
  { name: '樱桃', price: 35.0, sweetLevel: '⭐⭐⭐⭐⭐', seasonInfo: '早熟品种', cookingTip: '直接吃', nutrition: '含铁丰富', image: 'https://plus.unsplash.com/premium_photo-1688671923138-ff74e0f9a810?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Y2hlcnJ5fGVufDB8fDB8fHww?q=80&w=300' },
])

// --- 状态逻辑 ---
const tabs = ref([
  { name: ' 本地都在吃', count: 0 }, // 数量可动态计算
  { name: '应季蔬菜', count: 0 },
  { name: '应季水果', count: 0 }
])

// 初始化数量
tabs.value[0].count = localHotList.value.length
tabs.value[1].count = vegetables.value.length
tabs.value[2].count = fruits.value.length

const currentTab = ref(0)
const showDetail = ref(false)
const currentFood = ref<any>(null)

const switchTab = (index: number) => {
  currentTab.value = index
  // 滚动回顶部
  uni.pageScrollTo({ scrollTop: 0, duration: 0 })
}

const showFoodDetail = (item: any) => {
  currentFood.value = item
  showDetail.value = true
}

const copyName = () => {
  if (!currentFood.value) return
  uni.setClipboardData({
    data: currentFood.value.name,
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