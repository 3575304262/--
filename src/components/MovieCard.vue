<template>
  <div class="movie-card">
    <div class="card-header" @click="goToDetail">
      <h4 class="movie-title">
        {{ movie.title }}
        <span class="more-icon">>></span>
      </h4>
    </div>
    <div class="card-body">
      <img :src="movie.poster" :alt="movie.title" class="movie-poster" />
      <p class="movie-description">{{ truncatedDescription }}</p>
      <div class="movie-info">
        <span class="rating">评分：{{ movie.rating }}</span>
        <span class="duration">{{ movie.duration }}分钟</span>
      </div>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'MovieCard',
  props: {
    movie: {
      type: Object,
      required: true
    }
  },
  setup(props) {
    const router = useRouter()
    
    // 计算截断的描述
    const truncatedDescription = computed(() => {
      if (props.movie.description.length > 80) {
        return props.movie.description.substring(0, 80) + '...'
      }
      return props.movie.description
    })
    
    // 跳转到电影详情页
    const goToDetail = () => {
      router.push({
        name: 'MovieDetail',
        params: { id: props.movie.id }
      })
    }
    
    return {
      truncatedDescription,
      goToDetail
    }
  }
}
</script>

<style scoped>
.movie-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
  width: 280px;
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.movie-card:hover {
  transform: translateY(-5px) scale(1.02);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.card-header {
  margin-bottom: 15px;
}

.movie-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.more-icon {
  color: #409eff;
  font-size: 16px;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.movie-poster {
  width: 100%;
  height: 350px;
  object-fit: cover;
  border-radius: 4px;
}

.movie-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  margin: 0;
}

.movie-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #909399;
}

.rating {
  color: #f7ba2a;
  font-weight: 500;
}
</style>