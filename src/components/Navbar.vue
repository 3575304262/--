<template>
  <nav class="navbar">
    <div class="nav-left">
      <router-link to="/home" class="logo">电影购票系统</router-link>
    </div>
    <div class="nav-center">
      <router-link to="/home" class="nav-item">首页</router-link>
      <router-link to="/about" class="nav-item">关于</router-link>
    </div>
    <div class="nav-right">
      <div class="user-info" @click="showAvatarDialog = true">
        <img :src="userStore.avatar" alt="用户头像" class="avatar" />
        <span>{{ userStore.username }}</span>
      </div>
      <el-button type="text" @click="handleLogout">退出</el-button>
    </div>

    <!-- 头像对话框 -->
    <el-dialog
      v-model="showAvatarDialog"
      title="用户头像"
      width="30%"
    >
      <div class="avatar-dialog-content">
        <div class="avatar-with-watermark">
          <img :src="userStore.avatar" alt="用户头像" class="large-avatar" />
          <div class="watermark">用户头像</div>
        </div>
      </div>
    </el-dialog>
  </nav>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

export default {
  name: 'Navbar',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const showAvatarDialog = ref(false)
    
    // 退出登录
    const handleLogout = () => {
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    }
    
    return {
      router,
      userStore,
      showAvatarDialog,
      handleLogout
    }
  }
}
</script>

<style scoped>
.navbar {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 50px;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: all 0.3s ease;
}

/* 滚动效果 */
.navbar.scrolled {
  padding: 10px 50px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  text-decoration: none;
  transition: color 0.3s;
}

.logo:hover {
  color: #66b1ff;
}

.nav-center {
  display: flex;
  gap: 30px;
}

.nav-item {
  color: #303133;
  text-decoration: none;
  font-size: 16px;
  transition: color 0.3s;
  position: relative;
  padding: 5px 0;
}

.nav-item:hover,
.nav-item.router-link-active {
  color: #409eff;
}

/* 导航项激活状态下划线 */
.nav-item.router-link-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background-color: #409eff;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 5px 15px;
  border-radius: 20px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e0e0e0;
  transition: border-color 0.3s;
}

.user-info:hover .avatar {
  border-color: #409eff;
}

.user-info span {
  font-size: 16px;
  color: #303133;
  font-weight: 500;
}

/* 头像对话框样式 */
.avatar-dialog-content {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.avatar-with-watermark {
  position: relative;
  display: inline-block;
}

.large-avatar {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e0e0e0;
}

.watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(45deg);
  color: red;
  opacity: 0.5;
  font-size: 24px;
  font-weight: bold;
  pointer-events: none;
  white-space: nowrap;
  text-shadow: 0 0 2px rgba(255, 255, 255, 0.8);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar {
    padding: 15px 20px;
    flex-wrap: wrap;
  }
  
  .navbar.scrolled {
    padding: 10px 20px;
  }
  
  .logo {
    font-size: 20px;
  }
  
  .nav-center {
    gap: 20px;
    order: 3;
    width: 100%;
    justify-content: center;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #f0f0f0;
  }
  
  .nav-item {
    font-size: 14px;
  }
  
  .nav-right {
    gap: 10px;
  }
  
  .user-info {
    padding: 5px 10px;
  }
  
  .avatar {
    width: 35px;
    height: 35px;
  }
  
  .user-info span {
    font-size: 14px;
  }
  
  .large-avatar {
    width: 150px;
    height: 150px;
  }
  
  .watermark {
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .navbar {
    padding: 10px 15px;
  }
  
  .logo {
    font-size: 18px;
  }
  
  .nav-center {
    gap: 15px;
  }
  
  .user-info {
    gap: 5px;
  }
  
  .user-info span {
    display: none;
  }
}

/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.navbar {
  animation: fadeIn 0.5s ease;
}
</style>