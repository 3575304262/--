<template>
  <div class="home-container">
    <!-- 全局导航栏 -->
    <Navbar />

    <!-- 欢迎提示框 -->
    <el-dialog
      v-model="showWelcomeDialog"
      title="欢迎"
      width="30%"
      :show-close="false"
    >
      <p>欢迎您，{{ userStore.username }}用户</p>
      <template #footer>
        <el-button type="primary" @click="showWelcomeDialog = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 飘窗组件 -->
    <div 
      class="floating-window" 
      v-if="showFloatingWindow"
      :style="{ left: x + 'px', top: y + 'px' }"
      @mouseenter="pauseMove"
      @mouseleave="resumeMove"
    >
      <div class="close-btn" @click="showFloatingWindow = false">×</div>
      <div class="scroll-text">
        欢迎来到电影购票系统！更多精彩电影等您来！
      </div>
    </div>

    <!-- 轮播图 -->
    <div class="carousel-container">
      <el-carousel 
        :interval="2000" 
        type="card" 
        height="30vh"
        :show-indicators="false"
      >
        <el-carousel-item v-for="item in carouselImages" :key="item.id">
          <img :src="item.url" :alt="item.title" class="carousel-img">
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 电影列表 -->
    <div class="movie-list">
      <h3>热门电影</h3>
      <div class="movie-grid">
        <MovieCard 
          v-for="movie in movies" 
          :key="movie.id" 
          :movie="movie"
        />
      </div>
    </div>

  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import MovieCard from '../components/MovieCard.vue'
import moviesData from '../data/movies.json'
import { ElMessage } from 'element-plus'
import Navbar from '../components/Navbar.vue'

export default {
  name: 'Home',
  components: {
    MovieCard,
    Navbar
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const showWelcomeDialog = ref(false)
    const showFloatingWindow = ref(true)
    const movies = ref([])
    
    // 飘窗位置和移动
    const x = ref(0)
    const y = ref(0)
    const speedX = ref(2)
    const speedY = ref(2)
    let moveTimer = null
    
    const pauseMove = () => {
      if (moveTimer) {
        clearInterval(moveTimer)
      }
    }
    
    const resumeMove = () => {
      startMove()
    }
    
    const startMove = () => {
      moveTimer = setInterval(() => {
        const windowWidth = window.innerWidth - 200
        const windowHeight = window.innerHeight - 100
        
        x.value += speedX.value
        y.value += speedY.value
        
        if (x.value <= 0 || x.value >= windowWidth) {
          speedX.value = -speedX.value
        }
        if (y.value <= 60 || y.value >= windowHeight) {
          speedY.value = -speedY.value
        }
      }, 30)
    }
    
    const handleLogout = () => {
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    }
    
    onMounted(() => {
      // 显示欢迎提示框
      showWelcomeDialog.value = true
      
      // 加载电影数据
      movies.value = moviesData.movies
      
      // 初始化飘窗位置
      x.value = window.innerWidth / 2 - 100
      y.value = 100
      startMove()
    })
    
    onUnmounted(() => {
      if (moveTimer) {
        clearInterval(moveTimer)
      }
    })
    
    return {
      userStore,
      router,
      showWelcomeDialog,
      showFloatingWindow,
      movies,
      x,
      y,
      pauseMove,
      resumeMove,
      handleLogout,
      carouselImages: [
        { id: 1, url: 'https://picsum.photos/1200/400?random=1', title: '电影宣传1' },
        { id: 2, url: 'https://picsum.photos/1200/400?random=2', title: '电影宣传2' },
        { id: 3, url: 'https://picsum.photos/1200/400?random=3', title: '电影宣传3' }
      ]
    }
  }
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 主容器样式 */

/* 轮播图样式 */
.carousel-container {
  width: 100%;
  margin-bottom: 30px;
}

.carousel-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 电影列表样式 */
.movie-list {
  padding: 0 50px 50px;
}

.movie-list h3 {
  margin-bottom: 20px;
  font-size: 24px;
  color: #303133;
}

.movie-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  justify-items: center;
}

/* 飘窗样式 */
.floating-window {
  position: fixed;
  width: 200px;
  height: 100px;
  background-color: #409eff;
  color: white;
  border-radius: 5px;
  padding: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 999;
  cursor: move;
}

.close-btn {
  position: absolute;
  top: 5px;
  right: 10px;
  font-size: 20px;
  cursor: pointer;
}

.scroll-text {
  margin-top: 20px;
  white-space: nowrap;
  overflow: hidden;
  animation: scrollText 10s linear infinite;
}

@keyframes scrollText {
  0% {
    transform: translateX(200px);
  }
  100% {
    transform: translateX(-100%);
  }
}

/* 全局样式重置 */
</style>