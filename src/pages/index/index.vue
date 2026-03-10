<template>
  <view class="page-container">

    <!-- 1. 顶部：时间 + 地点 + 天气 (核心上下文) -->
    <view class="header-status">
      <view class="status-top">
        <view class="date-box">
          <text class="date-day">{{ currentDate.day }}</text>
          <text class="date-week">{{ currentDate.week }}</text>
        </view>
        <view class="location-box" @click="selectCity">
          <u-icon name="map" color="#fff" size="20"></u-icon>
          <text class="city-name">{{ currentUser.city }}</text>
          <u-icon name="arrow-down" color="#fff" size="14"></u-icon>
        </view>
      </view>

      <view class="status-weather">
        <text class="weather-text">{{ currentUser.weather }} · {{ currentUser.temp }}</text>
        <text class="weather-tip">适宜采摘：{{ currentUser.suitablePick }}</text>
      </view>
    </view>

    <!-- 2. 本地人都在吃 (横向滚动热点) -->
    <view class="local-hot-section">
      <view class="section-header-small" @click="goToList(0)">
        <!-- 左侧：图标 + 主标题 -->
        <view class="header-left">
          <u-icon name="fire" color="#FF6B35" size="20"></u-icon>
          <text class="section-title-small">{{ currentUser.city }}人现在都在吃</text>
        </view>

        <!-- 右侧：新增的引导文字 -->
        <view class="header-right">
          <text class="see-more-text">查看详情</text>
          <u-icon name="arrow-right" color="#999" size="14"></u-icon>
        </view>
      </view>

      <scroll-view scroll-x class="hot-scroll" show-scrollbar="false">
        <view class="hot-list">
          <view
              v-for="(item, index) in localHotList"
              :key="index"
              class="hot-item"
              @click="showFoodDetail(item)"
          >
            <image :src="item.image" class="hot-img" mode="aspectFill"></image>
            <view class="hot-info">
              <text class="hot-name">{{ item.name }}</text>
              <text class="hot-reason">{{ item.reason }}</text>
            </view>
            <view class="hot-rank" v-if="index < 3">{{ index + 1 }}</view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 3. 应季蔬菜大全 (网格平铺) -->
    <view class="category-section">
      <view class="category-header">
        <text class="cat-title">🥬 应季蔬菜</text>
        <text class="cat-count" @click="goToList(1)">共 {{ vegetables.length }} 种正当季</text>
      </view>

      <view class="food-grid">
        <view
            v-for="(item, index) in vegetables"
            :key="index"
            class="food-card"
            @click="showFoodDetail(item)"
        >
          <view class="food-img-box">
            <image :src="item.image" class="food-img" mode="aspectFill"></image>
            <view class="tag-local" v-if="item.isLocal">本地产</view>
          </view>
          <view class="food-name">{{ item.name }}</view>
          <view class="food-price">¥{{ item.price }}/斤</view>
        </view>
      </view>
    </view>

    <!-- 4. 应季水果大全 (网格平铺) -->
    <view class="category-section">
      <view class="category-header">
        <text class="cat-title fruit-color">🍎 应季水果</text>
        <text class="cat-count" @click="goToList(2)">共 {{ fruits.length }} 种正当季</text>
      </view>

      <view class="food-grid">
        <view
            v-for="(item, index) in fruits"
            :key="index"
            class="food-card"
            @click="showFoodDetail(item)"
        >
          <view class="food-img-box">
            <image :src="item.image" class="food-img" mode="aspectFill"></image>
            <view class="tag-sweet" v-if="item.sweetLevel">甜度{{ item.sweetLevel }}</view>
          </view>
          <view class="food-name">{{ item.name }}</view>
          <view class="food-price">¥{{ item.price }}/斤</view>
        </view>
      </view>
    </view>

    <!-- 底部占位 -->
    <view style="height: 60rpx;"></view>

    <!-- 半屏弹窗：食材详情 (不跳转页面，保持看板体验) -->
    <u-popup v-model="showDetail" mode="bottom" :round="24" :safeAreaInsetBottom="true">
      <view v-if="currentFood" class="detail-panel">
        <view class="detail-header">
          <image :src="currentFood.image" class="detail-img"></image>
          <view class="detail-info">
            <text class="detail-name">{{ currentFood.name }}</text>
            <text class="detail-season">{{ currentFood.seasonInfo }}</text>
          </view>
        </view>

        <view class="detail-content">
          <view class="info-row">
            <text class="label">本地均价</text>
            <text class="value">¥{{ currentFood.price }} / 500g</text>
          </view>
          <view class="info-row">
            <text class="label">最佳吃法</text>
            <text class="value">{{ currentFood.cookingTip }}</text>
          </view>
          <view class="info-row">
            <text class="label">营养亮点</text>
            <text class="value">{{ currentFood.nutrition }}</text>
          </view>
        </view>

        <view class="action-bar">
          <view class="buy-btn-group">
            <button class="platform-btn hm" @click.stop="jumpToPlatform('盒马')">盒马鲜生</button>
            <button class="platform-btn mt" @click.stop="jumpToPlatform('美团')">美团优选</button>
          </view>
          <button class="close-btn" @click="showDetail = false">关闭</button>
        </view>
      </view>
    </u-popup>

  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'

// --- 状态数据 ---
const showDetail = ref(false)
const currentFood = ref<any>(null)

// 模拟当前日期
const currentDate = reactive({
  day: '3月2日',
  week: '星期一'
})

// 模拟用户位置信息 (实际开发需调用 uni.getLocation)
const currentUser = reactive({
  city: '上海',
  weather: '多云转晴',
  temp: '12°C ~ 18°C',
  suitablePick: '绿叶菜、草莓'
})

// 本地人都在吃 (Top 热点)
const localHotList = ref([
  { name: '草头', reason: '酒香草头正嫩', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=200', id: 1 },
  { name: '蒜薹', reason: '蒜薹炒腊肉', image: 'https://copyright.bdstatic.com/vcg/creative/252949a84509212b11489c19d61ffdfe.jpg@wm_1,k_cGljX2JqaHdhdGVyLmpwZw==?q=80&w=200', id: 2 },
  { name: '草莓', reason: '南汇草莓红了', image: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=200', id: 3 },
  { name: '胡萝卜', reason: '清明前最鲜', image: 'https://plus.unsplash.com/premium_photo-1664527308326-e6e1c54db9ee?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8JUU4JTgzJUExJUU4JTkwJTlEJUU1JThEJTlDfGVufDB8fDB8fHww?q=80&w=200', id: 4 },
  { name: '白菜', reason: '营养又好吃', image: 'https://plus.unsplash.com/premium_photo-1702489575687-204529449d94?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Q2FiYmFnZXxlbnwwfHwwfHx8MA%3D%3D?q=80&w=200', id: 5 },
])

// 应季蔬菜数据
const vegetables = ref([
  { name: '春笋', price: 9.8, isLocal: true, seasonInfo: '春季限定', cookingTip: '油焖、炖肉', nutrition: '高纤维、低脂', image: 'https://images.unsplash.com/photo-1691053803737-7fbe52f5d70e?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?q=80&w=300' },
  { name: '菠菜', price: 4.5, isLocal: true, seasonInfo: '春菠最甜', cookingTip: '凉拌、做汤', nutrition: '补铁、维生素K', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=300' },
  { name: '草头', price: 12.0, isLocal: true, seasonInfo: '时令野菜', cookingTip: '酒炒、圈子', nutrition: '清热解毒', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=300' },
  { name: '胡萝卜', price: 8.0, isLocal: false, seasonInfo: '清明前', cookingTip: '馄饨、炒蛋', nutrition: '明目、降压', image: 'https://plus.unsplash.com/premium_photo-1724849305142-498abc1f7b89?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8JUU4JTgzJUExJUU4JTkwJTlEJUU1JThEJTlDfGVufDB8fDB8fHww?q=80&w=200' },
  { name: '芦笋', price: 15.0, isLocal: false, seasonInfo: '春季嫩芽', cookingTip: '清炒、烤制', nutrition: '抗癌、高蛋白', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=300' },
  { name: '蚕豆', price: 6.5, isLocal: true, seasonInfo: '本地上市', cookingTip: '葱油、煮饭', nutrition: '健脑、补钙', image: 'https://images.unsplash.com/photo-1605402966404-ec40b9bd5009?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8QnJvYWQlMjBiZWFuc3xlbnwwfHwwfHx8MA%3D%3D?q=80&w=300' },
])

// 应季水果数据
const fruits = ref([
  { name: '草莓', price: 18.8, sweetLevel: '⭐⭐⭐⭐', seasonInfo: '甜度巅峰', cookingTip: '直接吃、做酱', nutrition: '维C之王', image: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=300' },
  { name: '圣女果', price: 6.8, sweetLevel: '⭐⭐⭐', seasonInfo: '四季常供', cookingTip: '沙拉、零食', nutrition: '番茄红素', image: 'https://images.unsplash.com/photo-1570543375343-63fe3d67761b?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Q2hlcnJ5JTIwVG9tYXRvZXN8ZW58MHx8MHx8fDA%3D?q=80&w=300' },
  { name: '枇杷', price: 22.0, sweetLevel: '⭐⭐⭐⭐', seasonInfo: '早春第一果', cookingTip: '直接吃、熬膏', nutrition: '润肺止咳', image: 'https://images.unsplash.com/photo-1756670969537-7d3d521d9128?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8TG9xdWF0fGVufDB8fDB8fHww?q=80&w=300' },
  { name: '菠萝', price: 9.9, sweetLevel: '⭐⭐⭐⭐⭐', seasonInfo: '香气浓郁', cookingTip: '盐水泡、炒菜', nutrition: '助消化', image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?q=80&w=300' },
  { name: '桑葚', price: 15.0, sweetLevel: '⭐⭐⭐', seasonInfo: '短暂上市', cookingTip: '直接吃、泡酒', nutrition: '花青素', image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=300' },
  { name: '樱桃', price: 35.0, sweetLevel: '⭐⭐⭐⭐⭐', seasonInfo: '早熟品种', cookingTip: '直接吃', nutrition: '含铁丰富', image: 'https://plus.unsplash.com/premium_photo-1688671923138-ff74e0f9a810?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Y2hlcnJ5fGVufDB8fDB8fHww?q=80&w=300' },
])

// --- 方法 ---

const selectCity = () => {
  uni.showActionSheet({
    itemList: ['上海', '北京', '广州', '成都'],
    success: (res) => {
      const cities = ['上海', '北京', '广州', '成都']
      currentUser.city = cities[res.tapIndex]
      uni.showToast({ title: `已切换至${currentUser.city}`, icon: 'none' })
      // 实际逻辑：根据城市重新请求后端数据
    }
  })
}

const showFoodDetail = (item: any) => {
  currentFood.value = item
  showDetail.value = true
}

const jumpToPlatform = (platform: string) => {
  if (!currentFood.value) return

  uni.showModal({
    title: `前往${platform}`,
    content: `搜索"${currentFood.value.name}"查看实时价格和购买`,
    success: (res) => {
      if (res.confirm) {
        uni.setClipboardData({
          data: currentFood.value.name,
          success: () => {
            uni.showToast({ title: '已复制名称，请打开APP', icon: 'none' })
            // 这里可以添加跳转小程序的逻辑
            // uni.navigateToMiniProgram({ appId: '...' })
          }
        })
      }
    }
  })
}

const goToList = (tabIndex: number) => {
  // 将 tabIndex 作为参数传递过去，list 页面接收后自动切换到对应 Tab
  uni.navigateTo({
    url: `/pages/list/list?tab=${tabIndex}`
  })
}

onMounted(() => {
  // 实际项目中这里调用 uni.getLocation 和 天气接口
  console.log('页面加载，获取本地数据...')
})
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #F2F4F8; /* 冷灰蓝背景，突出信息卡片 */
  padding: 0 24rpx 24rpx;
}

/* 1. 顶部状态栏 */
.header-status {
  margin-top: 30rpx;
  background: linear-gradient(135deg, #2D5A27 0%, #4E8C46 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  color: #fff;
  box-shadow: 0 8px 20px rgba(45, 90, 39, 0.25);

  .status-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;

    .date-box {
      display: flex;
      flex-direction: column;
      .date-day { font-size: 42rpx; font-weight: 800; line-height: 1; }
      .date-week { font-size: 24rpx; opacity: 0.9; margin-top: 6rpx; }
    }

    .location-box {
      display: flex;
      align-items: center;
      gap: 8rpx;
      background: rgba(255,255,255,0.2);
      padding: 10rpx 20rpx;
      border-radius: 30rpx;

      .city-name { font-size: 28rpx; font-weight: 600; }
    }
  }

  .status-weather {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    font-size: 26rpx;
    background: rgba(255,255,255,0.1);
    padding: 16rpx;
    border-radius: 12rpx;

    .weather-text { font-weight: 600; }
    .weather-tip { opacity: 0.9; }
  }
}

/* 2. 本地热点 */
.local-hot-section {
  margin-top: 30rpx;

  .section-header-small {
    display: flex;
    align-items: center;
    justify-content: space-between; /* 关键：左右两端对齐 */
    margin-bottom: 20rpx;
    padding: 0 4rpx;

    /* 让整行看起来像一个按钮 */
    cursor: pointer;
    active-opacity: 0.7; /* 点击时的反馈 */

    .header-left {
      display: flex;
      align-items: center;
      gap: 12rpx;

      .section-title-small {
        font-size: 32rpx;
        font-weight: 800;
        color: #333;
        letter-spacing: 0.5px;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 6rpx;

      .see-more-text {
        font-size: 24rpx;
        color: #999;
        font-weight: 500;
      }

      /* 如果需要，可以在这里给箭头加一点动画 */
    }
  }

  .hot-scroll {
    white-space: nowrap;

    .hot-list {
      display: inline-flex;
      gap: 20rpx;

      .hot-item {
        position: relative;
        width: 240rpx;
        height: 140rpx;
        border-radius: 16rpx;
        overflow: hidden;
        flex-shrink: 0;
        box-shadow: 0 4px 10px rgba(0,0,0,0.05);

        .hot-img {
          width: 100%;
          height: 100%;
          filter: brightness(0.9);
        }

        .hot-info {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          padding: 12rpx;
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
          color: #fff;

          .hot-name {
            display: block;
            font-size: 28rpx;
            font-weight: 700;
          }
          .hot-reason {
            display: block;
            font-size: 20rpx;
            opacity: 0.9;
          }
        }

        .hot-rank {
          position: absolute;
          top: 10rpx;
          left: 10rpx;
          width: 40rpx;
          height: 40rpx;
          background: #FF6B35;
          color: #fff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20rpx;
          font-weight: 800;
          box-shadow: 0 2px 8px rgba(255, 107, 53, 0.4);
        }
      }
    }
  }
}

/* 3 & 4. 通用分类区块 */
.category-section {
  margin-top: 30rpx;
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4px 12px rgba(0,0,0,0.03);

  .category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;

    .cat-title {
      font-size: 32rpx;
      font-weight: 800;
      color: #333;
      &.fruit-color { color: #FF6B35; }
    }

    .cat-count {
      font-size: 24rpx;
      color: #999;
      background: #f5f5f5;
      padding: 6rpx 12rpx;
      border-radius: 20rpx;
    }
  }

  .food-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr); /* 3列布局，信息密度高 */
    gap: 20rpx;

    .food-card {
      display: flex;
      flex-direction: column;

      .food-img-box {
        position: relative;
        width: 100%;
        aspect-ratio: 1; /* 正方形图片 */
        border-radius: 12rpx;
        overflow: hidden;
        margin-bottom: 10rpx;
        background: #f9f9f9;

        .food-img {
          width: 100%;
          height: 100%;
        }

        .tag-local, .tag-sweet {
          position: absolute;
          top: 8rpx;
          right: 8rpx;
          background: rgba(0,0,0,0.6);
          color: #fff;
          font-size: 18rpx;
          padding: 4rpx 8rpx;
          border-radius: 8rpx;
          backdrop-filter: blur(2px);
        }
        .tag-sweet { background: rgba(255, 107, 53, 0.9); }
      }

      .food-name {
        font-size: 26rpx;
        font-weight: 600;
        color: #333;
        text-align: center;
        margin-bottom: 4rpx;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .food-price {
        font-size: 24rpx;
        color: #FF6B35;
        font-weight: 700;
        text-align: center;
      }
    }
  }
}

/* 弹窗样式 */
.detail-panel {
  padding: 30rpx;

  .detail-header {
    display: flex;
    gap: 20rpx;
    margin-bottom: 30rpx;

    .detail-img {
      width: 160rpx;
      height: 160rpx;
      border-radius: 16rpx;
      object-fit: cover;
    }

    .detail-info {
      display: flex;
      flex-direction: column;
      justify-content: center;

      .detail-name {
        font-size: 36rpx;
        font-weight: 800;
        color: #333;
        margin-bottom: 10rpx;
      }
      .detail-season {
        font-size: 26rpx;
        color: #2D5A27;
        background: #E8F5E9;
        padding: 6rpx 12rpx;
        border-radius: 8rpx;
        align-self: flex-start;
        font-weight: 600;
      }
    }
  }

  .detail-content {
    margin-bottom: 30rpx;

    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 16rpx 0;
      border-bottom: 1px solid #f0f0f0;

      .label { color: #666; font-size: 28rpx; }
      .value { color: #333; font-weight: 600; font-size: 28rpx; text-align: right; max-width: 60%; }
    }
  }

  .action-bar {
    display: flex;
    flex-direction: column;
    gap: 20rpx;

    .buy-btn-group {
      display: flex;
      gap: 20rpx;

      .platform-btn {
        flex: 1;
        height: 80rpx;
        border-radius: 40rpx;
        font-size: 28rpx;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;

        &.hm { background: #E60012; color: #fff; } /* 盒马红 */
        &.mt { background: #FFD101; color: #333; } /* 美团黄 */
      }
    }

    .close-btn {
      background: #f5f5f5;
      color: #666;
      height: 80rpx;
      border-radius: 40rpx;
      font-size: 28rpx;
      border: none;
    }
  }
}
</style>