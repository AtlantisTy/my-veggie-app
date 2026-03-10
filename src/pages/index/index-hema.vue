<template>
  <view class="page-container">

    <!-- 1. 顶部个性化问候 + 搜索 -->
    <view class="header-section">
      <view class="greeting">
        <text class="greeting-title">早安，尝尝春天的味道</text>
        <text class="greeting-sub">今日已更新 12 种应季鲜货</text>
      </view>

      <view class="search-wrapper">
        <u-search
            v-model="keyword"
            placeholder="搜索草莓、菠菜、春笋..."
            shape="round"
            bgColor="#ffffff"
            color="#666"
            focusColor="#FF6B35"
            @search="handleSearch"
            @custom="handleSearch"
            :style="{ boxShadow: '0 4px 12px rgba(255, 107, 53, 0.15)' }"
        ></u-search>
      </view>
    </view>

    <!-- 2. 滚动分类导航 (横向滑动，更现代) -->
    <scroll-view scroll-x class="category-scroll" show-scrollbar="false">
      <view class="category-list">
        <view
            v-for="(item, index) in categories"
            :key="index"
            class="category-item"
            :class="{ active: currentCatId === item.id }"
            @click="selectCategory(item)"
        >
          <view class="cat-icon-bg" :style="{ backgroundColor: currentCatId === item.id ? item.color : '#f0f0f0' }">
            <image :src="item.icon" class="cat-icon" mode="aspectFit"></image>
          </view>
          <text class="cat-name" :style="{ color: currentCatId === item.id ? item.color : '#666' }">{{ item.name }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 3. 瀑布流/网格推荐列表 (卡片式) -->
    <view class="section-header">
      <text class="section-title">🔥 当季必吃</text>
      <text class="section-more">查看全部 ></text>
    </view>

    <view class="product-grid">
      <view
          class="product-card"
          v-for="(product, index) in productList"
          :key="index"
          hover-class="card-hover"
          @click="goDetail(product.id)"
      >
        <!-- 图片区域 -->
        <view class="card-image-box">
          <image :src="product.image" class="card-image" mode="aspectFill"></image>
          <view class="fresh-tag">
            <u-icon name="checkmark-circle" color="#fff" size="14"></u-icon>
            <text>现摘</text>
          </view>
        </view>

        <!-- 内容区域 -->
        <view class="card-content">
          <view class="card-title">{{ product.name }}</view>
          <view class="card-desc">{{ product.description }}</view>

          <view class="card-bottom">
            <view class="price-box">
              <text class="currency">¥</text>
              <text class="price">{{ product.price }}</text>
              <text class="unit">/500g</text>
            </view>
            <view class="add-btn">
              <u-icon name="plus" color="#fff" size="18"></u-icon>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部安全区 -->
    <view style="height: 40px;"></view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

// --- 数据定义 ---
const keyword = ref<string>('')
const currentCatId = ref<number>(1)

interface Category {
  id: number
  name: string
  icon: string
  color: string // 每个分类有自己的主题色
}

interface Product {
  id: number
  name: string
  description: string
  price: number
  image: string
  season: string
}

// 模拟分类数据 (色彩更丰富)
const categories = ref<Category[]>([
  { id: 1, name: '全部', icon: 'https://img.icons8.com/color/48/vegetables.png', color: '#FF6B35' },
  { id: 2, name: '叶菜类', icon: 'https://img.icons8.com/color/48/spinach.png', color: '#2ECC71' },
  { id: 3, name: '根茎类', icon: 'https://img.icons8.com/color/48/carrot.png', color: '#FF9F43' },
  { id: 4, name: '鲜果类', icon: 'https://img.icons8.com/color/48/strawberry.png', color: '#FF6B6B' },
  { id: 5, name: '菌菇类', icon: 'https://img.icons8.com/color/48/mushroom.png', color: '#A569BD' },
  { id: 6, name: '豆制品', icon: 'https://img.icons8.com/color/48/tofu.png', color: '#F7D794' },
])

// 模拟商品数据 (增加了描述字段)
const productList = ref<Product[]>([
  {
    id: 101,
    name: '奶油草莓',
    description: '丹东直发 | 甜度爆表',
    price: 18.8,
    season: '春季',
    image: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 102,
    name: '有机菠菜',
    description: '农家自种 | 无农药残留',
    price: 4.5,
    season: '春季',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 103,
    name: '雷笋',
    description: '雨后春笋 | 鲜嫩爽口',
    price: 9.9,
    season: '春季',
    image: 'https://images.unsplash.com/photo-1629837948010-b8c8820a650d?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 104,
    name: '樱桃番茄',
    description: '自然熟 | 一口爆汁',
    price: 6.8,
    season: '四季',
    image: 'https://images.unsplash.com/photo-1563114773-88463338947e?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 105,
    name: '贝贝南瓜',
    description: '板栗口感 | 粉糯香甜',
    price: 5.5,
    season: '秋季',
    image: 'https://images.unsplash.com/photo-1570586437763-8f9a6d8c7748?q=80&w=600&auto=format&fit=crop'
  },
  {
    id: 106,
    name: '阳光玫瑰青提',
    description: '脆甜无籽 | 带有玫瑰香',
    price: 22.0,
    season: '夏季',
    image: 'https://images.unsplash.com/photo-1596363505729-4190a9506133?q=80&w=600&auto=format&fit=crop'
  },
])

// --- 方法 ---
const handleSearch = () => {
  if(!keyword.value) return;
  uni.showToast({ title: `正在搜索"${keyword.value}"`, icon: 'none' })
  // TODO: 调用后端搜索接口
}

const selectCategory = (item: Category) => {
  currentCatId.value = item.id
  uni.showToast({ title: `切换至${item.name}`, icon: 'none' })
  // TODO: 调用后端分类筛选接口

  // 模拟刷新列表动画
  productList.value = [] // 清空模拟加载
  setTimeout(() => {
    // 这里可以重新请求数据，暂时用原数据演示
    productList.value = [...productList.value, ...productList.value].slice(0, 6)
  }, 300)
}

const goDetail = (id: number) => {
  // 实际开发中跳转到详情页
  uni.showToast({ title: '查看商品详情', icon: 'none' })
}
</script>

<style lang="scss" scoped>
/* 页面容器 */
.page-container {
  min-height: 100vh;
  background-color: #F9F7F2; /* 暖米白背景 */
  padding: 30rpx 24rpx;
  box-sizing: border-box;
}

/* 1. 头部区域 */
.header-section {
  margin-bottom: 30rpx;

  .greeting {
    margin-bottom: 20rpx;
    display: flex;
    flex-direction: column;

    .greeting-title {
      font-size: 44rpx;
      font-weight: 800;
      color: #333;
      line-height: 1.2;
      margin-bottom: 8rpx;
      background: linear-gradient(45deg, #333, #555);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .greeting-sub {
      font-size: 26rpx;
      color: #888;
      font-weight: 500;
    }
  }

  .search-wrapper {
    /* 搜索框样式由组件内部控制，这里主要做布局 */
  }
}

/* 2. 分类滚动条 */
.category-scroll {
  white-space: nowrap;
  margin: 0 -24rpx 40rpx; /* 负边距让内容贴边 */
  padding: 0 24rpx;

  .category-list {
    display: inline-flex;
    gap: 24rpx;

    .category-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 120rpx;
      transition: all 0.3s ease;

      .cat-icon-bg {
        width: 100rpx;
        height: 100rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 12rpx;
        transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        box-shadow: 0 4px 10px rgba(0,0,0,0.05);

        .cat-icon {
          width: 56rpx;
          height: 56rpx;
        }
      }

      .cat-name {
        font-size: 26rpx;
        font-weight: 600;
      }

      /* 选中状态 */
      &.active .cat-icon-bg {
        transform: scale(1.1);
        box-shadow: 0 8px 20px rgba(255, 107, 53, 0.3);
      }
    }
  }
}

/* 3. 列表区域 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  padding: 0 4rpx;

  .section-title {
    font-size: 36rpx;
    font-weight: 800;
    color: #333;
    position: relative;
    padding-left: 20rpx;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 8rpx;
      height: 32rpx;
      background: linear-gradient(180deg, #FF6B35, #FF9F43);
      border-radius: 4rpx;
    }
  }

  .section-more {
    font-size: 24rpx;
    color: #999;
  }
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 24rpx;
}

.product-card {
  width: calc(50% - 12rpx);
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0,0,0,0.04);
  transition: transform 0.2s;

  &.card-hover {
    transform: scale(0.98);
  }

  .card-image-box {
    position: relative;
    width: 100%;
    height: 280rpx;
    background-color: #f0f0f0;

    .card-image {
      width: 100%;
      height: 100%;
      display: block;
    }

    .fresh-tag {
      position: absolute;
      top: 16rpx;
      left: 16rpx;
      background: rgba(46, 204, 113, 0.9);
      backdrop-filter: blur(4px);
      padding: 6rpx 12rpx;
      border-radius: 20rpx;
      display: flex;
      align-items: center;
      gap: 4rpx;

      text {
        color: #fff;
        font-size: 20rpx;
        font-weight: 600;
      }
    }
  }

  .card-content {
    padding: 20rpx;

    .card-title {
      font-size: 30rpx;
      font-weight: 700;
      color: #333;
      margin-bottom: 8rpx;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-desc {
      font-size: 22rpx;
      color: #999;
      margin-bottom: 16rpx;
      line-height: 1.4;
      height: 32rpx; /* 限制一行高度 */
      overflow: hidden;
    }

    .card-bottom {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;

      .price-box {
        display: flex;
        align-items: baseline;
        color: #FF6B35;

        .currency {
          font-size: 24rpx;
          font-weight: 700;
          margin-right: 4rpx;
        }
        .price {
          font-size: 38rpx;
          font-weight: 800;
          line-height: 1;
        }
        .unit {
          font-size: 20rpx;
          color: #999;
          margin-left: 4rpx;
          font-weight: 400;
        }
      }

      .add-btn {
        width: 56rpx;
        height: 56rpx;
        background: linear-gradient(135deg, #FF6B35, #FF9F43);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 10px rgba(255, 107, 53, 0.4);

        &:active {
          opacity: 0.8;
          transform: scale(0.9);
        }
      }
    }
  }
}
</style>