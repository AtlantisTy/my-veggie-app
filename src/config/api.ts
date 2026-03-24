// API 配置文件
// 修改 BASE_URL 即可切换不同环境

// 开发环境（本地）
const DEV_BASE_URL = 'http://localhost:8080'

// 生产环境（真实域名）- 部署时修改此处
const PROD_BASE_URL = 'https://your-domain.com'

// 当前使用的 baseURL，开发时使用 DEV_BASE_URL，上线前改为 PROD_BASE_URL
export const BASE_URL = DEV_BASE_URL

// API 接口路径配置
export const API = {
  // 应季蔬菜列表
  VEGETABLES: '/veggie/api/veggie-fruit/listCurrentSeasonVegetables',
  // 应季水果列表
  FRUITS: '/veggie/api/veggie-fruit/listCurrentSeasonFruits',
  // 城市推荐列表
  CITY_RECOMMENDATIONS: '/veggie/api/recommendation/listByCity',
} as const

// 请求封装
export const request = <T = any>(
  url: string,
  method: 'GET' | 'POST' = 'GET',
  data?: any
): Promise<T> => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      success: (res) => {
        const result = res.data as any
        if (result.code === 200) {
          resolve(result.data)
        } else {
          uni.showToast({
            title: result.msg || '请求失败',
            icon: 'none'
          })
          reject(result)
        }
      },
      fail: (err) => {
        uni.showToast({
          title: '网络请求失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}
