<template>
  <div class="movie-detail-container">
    <!-- 全局导航栏 -->
    <Navbar />

    <!-- 面包屑 -->
    <div class="breadcrumb-container" v-if="movie">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item><router-link to="/home">首页</router-link></el-breadcrumb-item>
        <el-breadcrumb-item>{{ movie.title }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 电影详情 -->
    <div class="movie-detail-content" v-if="movie">
      <div class="detail-left">
        <img :src="movie.poster" :alt="movie.title" class="poster-large" />
      </div>
      <div class="detail-center">
        <h1 class="movie-title-large">{{ movie.title }}</h1>
        <div class="movie-meta">
          <span class="rating-large">评分：{{ movie.rating }}</span>
          <span class="duration-large">{{ movie.duration }}分钟</span>
          <span class="release-date">{{ movie.releaseDate }}</span>
        </div>
        <div class="movie-genre">
          类型：<span v-for="(g, index) in movie.genre" :key="index">
            {{ g }}{{ index < movie.genre.length - 1 ? ' / ' : '' }}
          </span>
        </div>
        <div class="movie-director">
          导演：{{ movie.director }}
        </div>
        <div class="movie-actors">
          主演：<span v-for="(a, index) in movie.actors" :key="index">
            {{ a }}{{ index < movie.actors.length - 1 ? ' / ' : '' }}
          </span>
        </div>
        <div class="movie-description-large">
          <h3>剧情简介</h3>
          <p>{{ movie.description }}</p>
        </div>
      </div>
      <div class="detail-right">
        <el-button type="primary" size="large" @click="goToBooking" class="booking-btn">
          立即购票
        </el-button>
        <div class="advertisement" @mouseenter="adScaled = true" @mouseleave="adScaled = false">
          <div class="ad-content" :class="{ 'ad-scaled': adScaled }">
            <img src="https://picsum.photos/300/400?random=10" alt="广告" class="ad-img" />
            <p class="ad-text">限时优惠：购买两张及以上电影票，享受8折优惠！</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 评价功能 -->
    <div class="rating-section" v-if="movie">
      <div class="rating-actions">
        <el-button :type="isWantToSee ? 'primary' : 'default'" @click="toggleWantToSee">
          {{ isWantToSee ? '已想看' : '想看' }}
        </el-button>
        <el-button :type="isSeen ? 'primary' : 'default'" @click="toggleSeen">
          {{ isSeen ? '已看过' : '看过' }}
        </el-button>
        <el-button type="primary" @click="showShortReviewDialog = true">写短评</el-button>
        <el-button type="primary" @click="showLongReviewDialog = true">写影评</el-button>
        <el-rate v-model="userRating" @change="handleRatingChange"></el-rate>
        <el-dropdown @command="handleShare">
          <el-button>分享</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="url">{{ window.location.href }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="reviews-section" v-if="movie">
      <h3>用户评论</h3>
      <div class="review-list">
        <div class="review-item" v-for="(review, index) in reviews" :key="index">
          <div class="review-header">
            <span class="reviewer">{{ review.username }}</span>
            <span class="review-time">{{ review.time }}</span>
            <div class="review-actions">
              <el-button type="text" size="small" @click="editReview(index)">编辑</el-button>
              <el-button type="text" size="small" @click="deleteReview(index)">删除</el-button>
            </div>
          </div>
          <div class="review-content">{{ review.content }}</div>
          <el-rate v-model="review.rating" disabled></el-rate>
        </div>
      </div>
    </div>

    <!-- 短评对话框 -->
    <el-dialog
      v-model="showShortReviewDialog"
      title="写短评"
      width="50%"
    >
      <el-form :model="reviewForm">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.rating"></el-rate>
        </el-form-item>
        <el-form-item label="评论内容">
          <el-input type="textarea" v-model="reviewForm.content" :rows="3"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showShortReviewDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReview">提交</el-button>
      </template>
    </el-dialog>

    <!-- 影评对话框 -->
    <el-dialog
      v-model="showLongReviewDialog"
      title="写影评"
      width="70%"
    >
      <el-form :model="reviewForm">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.rating"></el-rate>
        </el-form-item>
        <el-form-item label="影评内容">
          <el-input type="textarea" v-model="reviewForm.content" :rows="8"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showLongReviewDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReview">提交</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import moviesData from '../data/movies.json'
import { ElMessage } from 'element-plus'
import Navbar from '../components/Navbar.vue'

export default {
  name: 'MovieDetail',
  components: {
    Navbar
  },
  props: {
    id: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const router = useRouter()
    const route = useRoute()
    const userStore = useUserStore()
    const movie = ref(null)
    const adScaled = ref(false)
    
    // 评价相关
    const isWantToSee = ref(false)
    const isSeen = ref(false)
    const userRating = ref(0)
    const showShortReviewDialog = ref(false)
    const showLongReviewDialog = ref(false)
    const reviews = ref([])
    const reviewForm = ref({
      rating: 0,
      content: ''
    })
    const editingIndex = ref(-1)
    
    // 获取电影信息
    const getMovieById = () => {
      const id = props.id || route.params.id
      movie.value = moviesData.movies.find(m => m.id === id)
    }
    
    // 从sessionStorage加载用户评价状态
    const loadUserRatingState = () => {
      const id = props.id || route.params.id
      const key = `movie_${id}_${userStore.userId}`
      const savedState = sessionStorage.getItem(key)
      if (savedState) {
        const state = JSON.parse(savedState)
        isWantToSee.value = state.isWantToSee || false
        isSeen.value = state.isSeen || false
        userRating.value = state.rating || 0
      }
      
      // 加载评论
      const reviewsKey = `reviews_${id}`
      const savedReviews = sessionStorage.getItem(reviewsKey)
      if (savedReviews) {
        reviews.value = JSON.parse(savedReviews)
      }
    }
    
    // 保存用户评价状态到sessionStorage
    const saveUserRatingState = () => {
      const id = props.id || route.params.id
      const key = `movie_${id}_${userStore.userId}`
      const state = {
        isWantToSee: isWantToSee.value,
        isSeen: isSeen.value,
        rating: userRating.value
      }
      sessionStorage.setItem(key, JSON.stringify(state))
    }
    
    // 保存评论到sessionStorage
    const saveReviews = () => {
      const id = props.id || route.params.id
      const reviewsKey = `reviews_${id}`
      sessionStorage.setItem(reviewsKey, JSON.stringify(reviews.value))
    }
    
    // 切换想看状态
    const toggleWantToSee = () => {
      isWantToSee.value = !isWantToSee.value
      saveUserRatingState()
    }
    
    // 切换看过状态
    const toggleSeen = () => {
      isSeen.value = !isSeen.value
      saveUserRatingState()
    }
    
    // 处理评分变化
    const handleRatingChange = () => {
      saveUserRatingState()
    }
    
    // 处理分享
    const handleShare = (command) => {
      if (command === 'url') {
        navigator.clipboard.writeText(window.location.href)
        ElMessage.success('链接已复制到剪贴板')
      }
    }
    
    // 跳转到购票页面
    const goToBooking = () => {
      router.push({
        name: 'Booking',
        params: { movieId: movie.value.id }
      })
    }
    
    // 提交评论
    const submitReview = () => {
      if (!reviewForm.value.content.trim()) {
        ElMessage.error('请输入评论内容')
        return
      }
      
      const review = {
        username: userStore.username,
        time: new Date().toLocaleString(),
        content: reviewForm.value.content,
        rating: reviewForm.value.rating
      }
      
      if (editingIndex.value >= 0) {
        reviews.value[editingIndex.value] = review
        editingIndex.value = -1
      } else {
        reviews.value.unshift(review)
      }
      
      saveReviews()
      
      // 重置表单
      reviewForm.value = {
        rating: 0,
        content: ''
      }
      
      showShortReviewDialog.value = false
      showLongReviewDialog.value = false
      ElMessage.success('评论提交成功')
    }
    
    // 编辑评论
    const editReview = (index) => {
      const review = reviews.value[index]
      if (review.username === userStore.username) {
        reviewForm.value = {
          rating: review.rating,
          content: review.content
        }
        editingIndex.value = index
        showShortReviewDialog.value = true
      } else {
        ElMessage.error('只能编辑自己的评论')
      }
    }
    
    // 删除评论
    const deleteReview = (index) => {
      const review = reviews.value[index]
      if (review.username === userStore.username) {
        reviews.value.splice(index, 1)
        saveReviews()
        ElMessage.success('评论已删除')
      } else {
        ElMessage.error('只能删除自己的评论')
      }
    }
    
    // 退出登录
    const handleLogout = () => {
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    }
    
    onMounted(() => {
      getMovieById()
      loadUserRatingState()
    })
    
    return {
      router,
      userStore,
      movie,
      adScaled,
      isWantToSee,
      isSeen,
      userRating,
      showShortReviewDialog,
      showLongReviewDialog,
      reviews,
      reviewForm,
      window,
      toggleWantToSee,
      toggleSeen,
      handleRatingChange,
      handleShare,
      goToBooking,
      submitReview,
      editReview,
      deleteReview,
      handleLogout
    }
  }
}
</script>

<style scoped>
.movie-detail-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 主容器样式 */

/* 面包屑样式 */
.breadcrumb-container {
  padding: 20px 50px;
  background-color: #fff;
  margin-bottom: 20px;
}

/* 电影详情内容 */
.movie-detail-content {
  display: flex;
  gap: 30px;
  padding: 0 50px 50px;
}

.detail-left {
  flex: 0 0 300px;
}

.poster-large {
  width: 300px;
  height: 450px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.detail-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.movie-title-large {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.movie-meta {
  display: flex;
  gap: 30px;
  font-size: 16px;
}

.rating-large {
  color: #f7ba2a;
  font-weight: 500;
}

.movie-genre,
.movie-director,
.movie-actors {
  font-size: 16px;
  color: #606266;
}

.movie-description-large {
  font-size: 16px;
  line-height: 1.6;
  color: #303133;
}

.movie-description-large h3 {
  margin-bottom: 10px;
  font-size: 20px;
}

.detail-right {
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.booking-btn {
  padding: 15px;
  font-size: 18px;
}

.advertisement {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.ad-content {
  transition: transform 0.3s;
}

.ad-scaled {
  transform: scale(1.05);
}

.ad-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 10px;
}

.ad-text {
  font-size: 14px;
  color: #606266;
  text-align: center;
}

/* 评价功能区 */
.rating-section {
  background-color: #fff;
  padding: 20px 50px;
  margin-bottom: 20px;
  border-top: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
}

.rating-actions {
  display: flex;
  gap: 20px;
  align-items: center;
}

/* 评论区 */
.reviews-section {
  padding: 20px 50px;
}

.reviews-section h3 {
  margin-bottom: 20px;
  font-size: 20px;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-item {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.reviewer {
  font-weight: 500;
  color: #303133;
}

.review-time {
  font-size: 14px;
  color: #909399;
}

.review-content {
  margin-bottom: 10px;
  line-height: 1.6;
  color: #303133;
}

/* 主容器样式 */
</style>