<template>
  <div class="booking-container">
    <!-- 导航栏 -->
    <Navbar />

    <!-- 面包屑 -->
    <div class="breadcrumb-container">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item><router-link to="/home">首页</router-link></el-breadcrumb-item>
        <el-breadcrumb-item><router-link :to="{ name: 'MovieDetail', params: { id: movieId } }">电影详情</router-link></el-breadcrumb-item>
        <el-breadcrumb-item>选座购票</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 电影信息 -->
    <div v-if="movie" class="movie-info-section">
      <h2>{{ movie.title }}</h2>
      <p>票价：¥{{ movie.price }}/张</p>
    </div>

    <!-- 银幕 -->
    <div v-if="movie" class="screen">
      <div class="screen-content">
        <span>{{ movie.title }}</span>
      </div>
    </div>

    <!-- 选座区域 -->
    <div v-if="movie" class="seats-container">
      <div class="seats-grid">
        <div 
          v-for="(seat, index) in seats" 
          :key="index"
          class="seat"
          :class="{ 'seat-selected': seat.selected }"
          :style="getSeatStyle(index)"
          @click="toggleSeat(index)"
        >
          座位{{ index + 1 }}
        </div>
      </div>
    </div>

    <!-- 座位信息 -->
    <div v-if="movie" class="selected-info">
      <div class="selected-count">
        已选座位：<span>{{ selectedCount }}个</span>
      </div>
      <div class="total-price">
        总价：<span class="price">¥{{ totalPrice }}</span>
      </div>
      <el-button type="primary" size="large" @click="confirmBooking">确认购买</el-button>
    </div>

    <!-- 座位图例 -->
    <div class="seat-legend">
      <div class="legend-item">
        <div class="legend-seat"></div>
        <span>可选座位</span>
      </div>
      <div class="legend-item">
        <div class="legend-seat selected"></div>
        <span>已选座位</span>
      </div>
    </div>

    
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import moviesData from '../data/movies.json'
import { ElMessage, ElMessageBox } from 'element-plus'
import Navbar from '../components/Navbar.vue'

export default {
  name: 'Booking',
  components: {
    Navbar
  },
  props: {
    movieId: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const router = useRouter()
    const route = useRoute()
    const userStore = useUserStore()
    const movie = ref(null)
    // 初始化座位（7行8列，共56个座位）
    const seats = ref(
      Array(56).fill().map((_, index) => ({
        id: index + 1,
        row: Math.floor(index / 8) + 1,
        col: (index % 8) + 1,
        selected: false
      }))
    )
    
    // 获取电影信息
    const getMovieById = () => {
      const id = props.movieId || route.params.movieId
      movie.value = moviesData.movies.find(m => m.id === id)
    }
    
    // 计算选中座位数量
    const selectedCount = computed(() => {
      return seats.value.filter(seat => seat.selected).length
    })
    
    // 计算总价
    const totalPrice = computed(() => {
      return selectedCount.value * (movie.value?.price || 40)
    })
    
    // 获取座位样式
    const getSeatStyle = (index) => {
      const col = index % 8
      const style = {}
      
      // 设置座位大小
      style.width = '8vw'
      style.maxWidth = '80px'
      style.height = '8vw'
      style.maxHeight = '80px'
      
      // 设置间隔
      if (col === 1 || col === 5) { // 第二列和第六列右侧
        style.marginRight = '55px'
      } else {
        style.marginRight = '5px'
      }
      
      // 设置行间距
      if (index % 8 === 7) { // 每行最后一个
        style.marginBottom = '10px'
      }
      
      return style
    }
    
    // 切换座位选中状态
    const toggleSeat = (index) => {
      seats.value[index].selected = !seats.value[index].selected
    }
    
    // 确认购买
    const confirmBooking = () => {
      if (selectedCount.value === 0) {
        ElMessage.warning('请至少选择一个座位')
        return
      }
      
      // 显示总价确认框
      ElMessageBox.confirm(
        `总价：¥${totalPrice.value}，是否确认购买？`,
        '确认购买',
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        // 准备订单数据
        const orderData = {
          movieId: movie.value.id,
          movieTitle: movie.value.title,
          price: movie.value.price,
          selectedSeats: seats.value.filter(seat => seat.selected).map(seat => seat.id),
          count: selectedCount.value,
          totalPrice: totalPrice.value,
          username: userStore.username,
          phone: userStore.currentUser?.phone || ''
        }
        
        // 存储订单信息到sessionStorage，供下一页使用
        sessionStorage.setItem('currentOrder', JSON.stringify(orderData))
        
        // 跳转到订单确认页面
        router.push('/order-confirm')
      }).catch(() => {
        // 取消购买
      })
    }
    
    
    
    onMounted(() => {
      getMovieById()
    })
    
    return {
      router,
      userStore,
      movie,
      seats,
      selectedCount,
      totalPrice,
      getSeatStyle,
      toggleSeat,
      confirmBooking
    }
  }
}
</script>

<style scoped>
.booking-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 50px;
}

/* 主容器样式 */

/* 面包屑样式 */
.breadcrumb-container {
  width: 100%;
  padding: 20px 50px;
  background-color: #fff;
  margin-bottom: 20px;
}

/* 电影信息 */
.movie-info-section {
  text-align: center;
  margin-bottom: 30px;
}

.movie-info-section h2 {
  font-size: 28px;
  color: #303133;
  margin-bottom: 10px;
}

.movie-info-section p {
  font-size: 18px;
  color: #606266;
}

/* 银幕样式 */
.screen {
  width: 80%;
  height: 80px;
  background-color: #e0e0e0;
  margin: 30px 0;
  border-radius: 100% 100% 0 0;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.screen-content {
  font-size: 20px;
  color: #606266;
  font-weight: 500;
}

/* 座位容器 */
.seats-container {
  width: 90%;
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.seats-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 900px;
}

/* 座位样式 */
.seat {
  background-color: #dcdfe6;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.3s;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
  margin-bottom: 5px;
  user-select: none;
}

.seat:hover {
  background-color: #c0c4cc;
}

.seat-selected {
  background-color: #f56c6c;
  color: #fff;
}

.seat-selected:hover {
  background-color: #e64340;
}

/* 选中信息 */
.selected-info {
  width: 90%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.selected-count {
  font-size: 18px;
  color: #303133;
}

.selected-count span {
  font-weight: 500;
  color: #409eff;
}

.total-price {
  font-size: 18px;
  color: #303133;
}

.total-price .price {
  font-size: 24px;
  font-weight: bold;
  color: #f56c6c;
}

/* 座位图例 */
.seat-legend {
  display: flex;
  gap: 30px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.legend-seat {
  width: 20px;
  height: 20px;
  background-color: #dcdfe6;
  border-radius: 4px;
}

.legend-seat.selected {
  background-color: #f56c6c;
}

/* 样式已整合到Navbar组件中 */
</style>