import { defineStore } from 'pinia'
import userData from '../data/users.json'

export const useUserStore = defineStore('user', {
  state: () => ({
    currentUser: null,
    isLoggedIn: false
  }),
  
  actions: {
    // 初始化时从sessionStorage加载用户信息
    initUser() {
      const storedUser = sessionStorage.getItem('user')
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser)
        this.isLoggedIn = true
      }
    },
    
    // 登录操作
    login(user) {
      this.currentUser = user
      this.isLoggedIn = true
      // 存储到sessionStorage
      sessionStorage.setItem('user', JSON.stringify(user))
    },
    
    // 注册操作
    register(newUser) {
      // 在实际项目中，这里应该调用后端API
      // 这里我们只是模拟添加到本地数据中
      userData.users.push(newUser)
      // 存储到sessionStorage
      sessionStorage.setItem('user', JSON.stringify(newUser))
      this.currentUser = newUser
      this.isLoggedIn = true
    },
    
    // 登出操作
    logout() {
      this.currentUser = null
      this.isLoggedIn = false
      sessionStorage.removeItem('user')
    },
    
    // 更新用户信息
    updateUser(userInfo) {
      if (this.currentUser) {
        this.currentUser = { ...this.currentUser, ...userInfo }
        sessionStorage.setItem('user', JSON.stringify(this.currentUser))
      }
    }
  },
  
  getters: {
    // 获取用户名
    username: (state) => state.currentUser?.username || '',
    
    // 获取用户头像
    avatar: (state) => state.currentUser?.avatar || '/default-avatar.png',
    
    // 获取用户ID
    userId: (state) => state.currentUser?.id || ''
  }
})