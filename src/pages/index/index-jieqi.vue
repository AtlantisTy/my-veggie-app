<template>
  <view class="page-container">

    <!-- 1. 顶部：节气与日历 (科普核心) -->
    <view class="header-solar">
      <view class="solar-term">
        <text class="term-label">当前节气</text>
        <text class="term-name">{{ currentSolarTerm.name }}</text>
        <text class="term-date">{{ currentSolarTerm.date }}</text>
      </view>
      <view class="solar-tip">
        <u-icon name="bulb" color="#2D5A27" size="20"></u-icon>
        <text class="tip-text">{{ currentSolarTip }}</text>
      </view>
    </view>

    <!-- 2. 搜索栏 (弱化，仅作为辅助) -->
    <view class="search-box">
      <u-search
          v-model="keyword"
          placeholder="搜索食材功效、禁忌..."
          shape="round"
          bgColor="#f5f5f5"
          color="#666"
          @search="handleSearch"
      ></u-search>
    </view>

    <!-- 3. 核心推荐流 (杂志风卡片) -->
    <view class="section-title-wrap">
      <text class="section-title">🌿 本季必吃·科普指南</text>
      <text class="section-sub">懂吃，才更健康</text>
    </view>

    <view class="article-list">
      <view
          class="article-card"
          v-for="(item, index) in articleList"
          :key="index"
          @click="goArticleDetail(item)"
      >
        <!-- 封面图 -->
        <view class="card-cover">
          <image :src="item.cover" class="cover-img" mode="aspectFill"></image>
          <view class="platform-tag" v-if="item.platform">
            <text>{{ item.platform }}</text>
          </view>
          <view class="season-badge">{{ item.season }}</view>
        </view>

        <!-- 内容区 -->
        <view class="card-body">
          <view class="card-title">{{ item.title }}</view>
          <view class="card-summary">{{ item.summary }}</view>

          <!-- 知识点标签 -->
          <view class="knowledge-tags">
            <u-tag
                v-for="(tag, tIndex) in item.tags"
                :key="tIndex"
                plain
                size="mini"
                :text="tag"
                type="primary"
                shape="circle"
                customStyle="margin-right: 10rpx; font-size: 22rpx;"
            ></u-tag>
          </view>

          <!-- 底部操作栏：阅读 + 购买 -->
          <view class="card-footer">
            <view class="author-info">
              <image src="https://img.icons8.com/color/48/expert.png" class="avatar"></image>
              <text class="author-name">时令百科</text>
              <text class="read-count">{{ item.readCount }}阅读</text>
            </view>

            <view class="action-btn" @click.stop="buyNow(item)">
              <text class="btn-text">查看购买渠道</text>
              <u-icon name="arrow-right" color="#fff" size="14"></u-icon>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 4. 原生广告位模拟 (穿插在列表中) -->
    <view class="ad-placeholder">
      <text class="ad-label">广告</text>
      <text class="ad-content">有机农场直供 · 新人立减 20 元</text>
      <u-button type="primary" size="mini" shape="circle" plain>立即领取</u-button>
    </view>

    <!-- 底部导航 (可选，这里简化为占位) -->
    <view style="height: 100rpx;"></view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// --- 数据定义 ---
const keyword = ref<string>('')

// 模拟当前节气 (2026-03-02 接近惊蛰)
const currentSolarTerm = ref({
  name: '惊蛰',
  date: '3月5日',
  desc: '春雷乍动，万物生机盎然'
})

const currentSolarTip = ref('惊蛰时节宜吃梨，润肺止咳；多吃绿叶菜，护肝养阳。')

interface Article {
  id: number
  title: string
  summary: string
  cover: string
  season: string
  tags: string[]
  platform?: string // 推荐平台：盒马、美团等
  readCount: string
  link?: string // 跳转链接
}

const articleList = ref<Article[]>([
  {
    id: 1,
    title: '春笋正当时：如何挑选最嫩的“山珍”？',
    summary: '雨后春笋节节高，但你知道怎么避开苦涩味吗？内含3种经典做法及禁忌人群提醒。',
    cover: 'https://images.unsplash.com/photo-1629837948010-b8c8820a650d?q=80&w=800&auto=format&fit=crop',
    season: '春季限定',
    tags: ['护肝', '高纤维', '低卡'],
    platform: '盒马鲜生',
    readCount: '1.2w'
  },
  {
    id: 2,
    title: '草莓农残超标？专家教你“正确清洗法”',
    summary: '直接用水冲是大错特错！只需一碗面粉，轻松去除表面残留，放心给孩子吃。',
    cover: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=800&auto=format&fit=crop',
    season: '当季热销',
    tags: ['维生素C', '美容', '清洗技巧'],
    platform: '美团优选',
    readCount: '3.5w'
  },
  {
    id: 3,
    title: '菠菜焯水还是直接炒？90%的人都做错了',
    summary: '草酸含量高会影响钙吸收？揭秘菠菜的正确烹饪姿势，营养流失减少一半。',
    cover: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=800&auto=format&fit=crop',
    season: '春季必备',
    tags: ['补铁', '补钙', '烹饪误区'],
    readCount: '8900'
  },
  {
    id: 4,
    title: '圣女果 vs 大番茄：营养价值大比拼',
    summary: '小小的圣女果真的比大番茄更有营养吗？数据告诉你真相，减肥党必看。',
    cover: 'https://images.unsplash.com/photo-1563114773-88463338947e?q=80&w=800&auto=format&fit=crop',
    season: '四季常备',
    tags: ['抗氧化', '减肥', '对比测评'],
    platform: '京东到家',
    readCount: '2.1w'
  }
])

// --- 方法 ---

const handleSearch = () => {
  uni.showToast({ title: `搜索科普：${keyword.value}`, icon: 'none' })
  // 跳转到搜索结果页
}

const goArticleDetail = (item: Article) => {
  // 跳转到文章详情页（科普内容）
  // 实际路径：/pages/article/detail?id=xxx
  uni.navigateTo({
    url: `/pages/article/detail?id=${item.id}&title=${encodeURIComponent(item.title)}`
  })
}

const buyNow = (item: Article) => {
  if (!item.platform) {
    uni.showToast({ title: '暂无购买渠道', icon: 'none' })
    return
  }

  // 核心转化逻辑：
  // 1. 复制淘口令/链接
  // 2. 或者直接跳转小程序 (需配置半屏跳转或跳转外部)
  uni.showModal({
    title: `前往 ${item.platform} 购买`,
    content: `将为您跳转至 ${item.platform} 搜索“${item.title.split('：')[0]}”，是否继续？`,
    success: function (res) {
      if (res.confirm) {
        // 模拟跳转
        console.log('跳转逻辑：打开盒马/美团小程序搜索关键词')
        // 真实场景：
        // uni.navigateToMiniProgram({ appId: '...' })
        // 或者复制剪贴板
        uni.setClipboardData({
          data: item.title.split('：')[0],
          success: () => {
            uni.showToast({ title: '已复制名称，请打开对应 APP', icon: 'none' })
          }
        })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
/* 全局容器：纯白/米白背景，强调阅读感 */
.page-container {
  min-height: 100vh;
  background-color: #FAFAF9; /* 极淡的纸色 */
  padding: 0 30rpx 40rpx;
}

/* 1. 节气头部 */
.header-solar {
  margin-top: 40rpx;
  margin-bottom: 30rpx;
  background: linear-gradient(135deg, #2D5A27 0%, #4E8C46 100%);
  border-radius: 24rpx;
  padding: 30rpx;
  color: #fff;
  box-shadow: 0 8px 20px rgba(45, 90, 39, 0.2);
  position: relative;
  overflow: hidden;

  /* 装饰背景圆 */
  &::before {
    content: '';
    position: absolute;
    top: -20rpx;
    right: -20rpx;
    width: 100rpx;
    height: 100rpx;
    background: rgba(255,255,255,0.1);
    border-radius: 50%;
  }

  .solar-term {
    display: flex;
    align-items: baseline;
    gap: 12rpx;
    margin-bottom: 16rpx;

    .term-label {
      font-size: 24rpx;
      opacity: 0.8;
      background: rgba(255,255,255,0.2);
      padding: 4rpx 12rpx;
      border-radius: 8rpx;
    }

    .term-name {
      font-size: 48rpx;
      font-weight: 800;
      font-family: 'Songti SC', serif; /* 尝试使用宋体增加文化感 */
    }

    .term-date {
      font-size: 26rpx;
      opacity: 0.9;
    }
  }

  .solar-tip {
    display: flex;
    align-items: center;
    gap: 10rpx;
    font-size: 26rpx;
    line-height: 1.5;
    background: rgba(255,255,255,0.1);
    padding: 16rpx;
    border-radius: 12rpx;
    backdrop-filter: blur(4px);

    .tip-text {
      flex: 1;
    }
  }
}

/* 2. 搜索框 */
.search-box {
  margin-bottom: 40rpx;
}

/* 3. 标题区 */
.section-title-wrap {
  margin-bottom: 30rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;

  .section-title {
    font-size: 38rpx;
    font-weight: 800;
    color: #333;
    font-family: 'Songti SC', serif;
  }

  .section-sub {
    font-size: 26rpx;
    color: #888;
    font-weight: 400;
  }
}

/* 4. 文章卡片流 */
.article-list {
  display: flex;
  flex-direction: column;
  gap: 40rpx;
}

.article-card {
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }

  .card-cover {
    position: relative;
    width: 100%;
    height: 400rpx;

    .cover-img {
      width: 100%;
      height: 100%;
      display: block;
    }

    .season-badge {
      position: absolute;
      top: 20rpx;
      left: 20rpx;
      background: rgba(0,0,0,0.6);
      color: #fff;
      font-size: 22rpx;
      padding: 8rpx 16rpx;
      border-radius: 20rpx;
      backdrop-filter: blur(4px);
    }

    .platform-tag {
      position: absolute;
      top: 20rpx;
      right: 20rpx;
      background: #FF6B35;
      color: #fff;
      font-size: 22rpx;
      font-weight: 600;
      padding: 8rpx 16rpx;
      border-radius: 20rpx;
      box-shadow: 0 4px 10px rgba(255, 107, 53, 0.4);
    }
  }

  .card-body {
    padding: 30rpx;

    .card-title {
      font-size: 34rpx;
      font-weight: 700;
      color: #333;
      line-height: 1.4;
      margin-bottom: 16rpx;
      font-family: 'Songti SC', serif; /* 标题用宋体 */
    }

    .card-summary {
      font-size: 28rpx;
      color: #666;
      line-height: 1.6;
      margin-bottom: 24rpx;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .knowledge-tags {
      display: flex;
      flex-wrap: wrap;
      margin-bottom: 30rpx;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #f0f0f0;
      padding-top: 24rpx;

      .author-info {
        display: flex;
        align-items: center;
        gap: 12rpx;

        .avatar {
          width: 48rpx;
          height: 48rpx;
          border-radius: 50%;
        }

        .author-name {
          font-size: 26rpx;
          font-weight: 600;
          color: #333;
        }

        .read-count {
          font-size: 22rpx;
          color: #999;
          margin-left: 8rpx;
        }
      }

      .action-btn {
        background: linear-gradient(90deg, #2D5A27, #4E8C46);
        color: #fff;
        padding: 12rpx 24rpx;
        border-radius: 30rpx;
        display: flex;
        align-items: center;
        gap: 8rpx;
        font-size: 26rpx;
        font-weight: 600;
        box-shadow: 0 4px 10px rgba(45, 90, 39, 0.3);

        &:active {
          opacity: 0.9;
        }
      }
    }
  }
}

/* 5. 广告位 */
.ad-placeholder {
  margin-top: 40rpx;
  background: #f9f9f9;
  border: 1px dashed #ddd;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;

  .ad-label {
    font-size: 20rpx;
    color: #999;
    align-self: flex-start;
  }

  .ad-content {
    font-size: 28rpx;
    color: #333;
    font-weight: 600;
  }
}
</style>