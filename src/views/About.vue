<template>
  <div class="about-container">
    <!-- 导航栏 -->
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
    </nav>

    <!-- 面包屑 -->
    <div class="breadcrumb-container">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item><router-link to="/home">首页</router-link></el-breadcrumb-item>
        <el-breadcrumb-item>关于</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 关于页面内容 -->
    <div class="about-content">
      <div class="about-header">
        <h1>关于系统</h1>
        <p>电影购票系统 v1.0.0</p>
      </div>

      <!-- 用户信息管理 -->
      <div class="user-management">
        <h2>用户信息管理</h2>
        
        <!-- 用户信息表格 -->
        <div class="user-info-section">
          <el-card>
            <template #header>
              <div class="card-header">
                <span>个人信息</span>
                <el-button type="primary" size="small" @click="editMode = true">编辑信息</el-button>
              </div>
            </template>
            
            <div class="user-info-form" v-if="currentUser">
              <div class="form-row">
                <div class="form-item">
                  <label>用户名：</label>
                  <div class="form-value" v-if="!editMode">{{ currentUser.username }}</div>
                  <el-input v-if="editMode" v-model="editForm.username" placeholder="请输入用户名" class="edit-input" />
                </div>
                
                <div class="form-item">
                  <label>用户ID：</label>
                  <div class="form-value">{{ currentUser.id }}</div>
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-item">
                  <label>邮箱：</label>
                  <div class="form-value" v-if="!editMode">{{ currentUser.email || '未设置' }}</div>
                  <el-input v-if="editMode" v-model="editForm.email" placeholder="请输入邮箱" type="email" class="edit-input" />
                </div>
                
                <div class="form-item">
                  <label>手机号：</label>
                  <div class="form-value" v-if="!editMode">{{ currentUser.phone || '未设置' }}</div>
                  <el-input v-if="editMode" v-model="editForm.phone" placeholder="请输入手机号" type="tel" maxlength="11" class="edit-input" />
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-item">
                  <label>注册时间：</label>
                  <div class="form-value">{{ formatDate(currentUser.registerTime) }}</div>
                </div>
                
                <div class="form-item">
                  <label>用户类型：</label>
                  <div class="form-value">{{ currentUser.isAdmin ? '管理员' : '普通用户' }}</div>
                </div>
              </div>
              
              <!-- 头像上传 -->
              <div class="form-row avatar-row">
                <div class="form-item">
                  <label>头像：</label>
                  <div class="avatar-upload">
                    <img :src="userStore.avatar" alt="用户头像" class="user-avatar" />
                    <input 
                      type="file" 
                      ref="fileInput" 
                      style="display: none" 
                      accept="image/*" 
                      @change="handleAvatarUpload"
                    />
                    <el-button type="primary" size="small" @click="$refs.fileInput.click()">更换头像</el-button>
                  </div>
                </div>
              </div>
              
              <!-- 编辑模式操作按钮 -->
              <div class="edit-actions" v-if="editMode">
                <el-button type="primary" @click="saveUserInfo">保存</el-button>
                <el-button @click="cancelEdit">取消</el-button>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 订单历史 -->
        <div class="order-history-section">
          <h3>订单历史</h3>
          <el-table :data="orderHistory" style="width: 100%" v-if="orderHistory.length > 0">
            <el-table-column prop="orderId" label="订单号" width="200">
              <template #default="scope">
                <el-tag>{{ scope.row.orderId }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="movieTitle" label="电影" width="180" />
            <el-table-column prop="selectedSeats" label="座位" width="150">
              <template #default="scope">
                {{ formatSeats(scope.row.selectedSeats) }}
              </template>
            </el-table-column>
            <el-table-column prop="count" label="数量" width="80" />
            <el-table-column prop="totalPrice" label="总价" width="100">
              <template #default="scope">
                <span class="price">¥{{ scope.row.totalPrice }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="下单时间">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
          </el-table>
          <div v-else class="empty-history">
            <el-empty description="暂无订单记录" />
          </div>
        </div>
      </div>

      <!-- 系统信息 -->
      <div class="system-info">
        <h2>系统信息</h2>
        <el-card>
          <div class="info-item">
            <span class="info-label">系统名称：</span>
            <span class="info-value">电影购票系统</span>
          </div>
          <div class="info-item">
            <span class="info-label">版本号：</span>
            <span class="info-value">v1.0.0</span>
          </div>
          <div class="info-item">
            <span class="info-label">开发框架：</span>
            <span class="info-value">Vue 3 + Vite + Element Plus</span>
          </div>
          <div class="info-item">
            <span class="info-label">功能特点：</span>
            <span class="info-value">登录注册、电影浏览、选座购票、订单管理</span>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 头像对话框 -->
    <el-dialog
      v-model="showAvatarDialog"
      title="用户头像"
      width="30%"
    >
      <div class="avatar-dialog-content">
        <img :src="userStore.avatar" alt="用户头像" class="large-avatar" />
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

export default {
  name: 'About',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const editMode = ref(false)
    const orderHistory = ref([])
    const fileInput = ref(null)
    
    // 编辑表单数据
    const editForm = reactive({
      username: '',
      email: '',
      phone: ''
    })
    
    // 获取当前用户信息
    const currentUser = computed(() => userStore.currentUser)
    
    // 加载订单历史
    const loadOrderHistory = () => {
      const history = JSON.parse(sessionStorage.getItem('orderHistory') || '[]')
      orderHistory.value = history
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return '未知'
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }
    
    // 格式化座位号
    const formatSeats = (seats) => {
      if (!seats || seats.length === 0) return '无'
      return seats.join(', ')
    }
    
    // 取消编辑
    const cancelEdit = () => {
      editMode.value = false
      // 重置表单
      resetEditForm()
    }
    
    // 重置编辑表单
    const resetEditForm = () => {
      editForm.username = currentUser.value?.username || ''
      editForm.email = currentUser.value?.email || ''
      editForm.phone = currentUser.value?.phone || ''
    }
    
    // 保存用户信息
    const saveUserInfo = () => {
      // 简单验证
      if (!editForm.username.trim()) {
        ElMessage.warning('用户名不能为空')
        return
      }
      
      // 验证邮箱格式
      if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
        ElMessage.warning('请输入正确的邮箱格式')
        return
      }
      
      // 验证手机号格式
      if (editForm.phone && !/^1[3-9]\d{9}$/.test(editForm.phone)) {
        ElMessage.warning('请输入正确的手机号格式')
        return
      }
      
      // 更新用户信息
      userStore.updateUser({
        username: editForm.username,
        email: editForm.email,
        phone: editForm.phone
      })
      
      editMode.value = false
      ElMessage.success('用户信息更新成功')
    }
    
    // 处理头像上传
    const handleAvatarUpload = (event) => {
      const file = event.target.files[0]
      if (!file) return
      
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        ElMessage.warning('请上传图片文件')
        return
      }
      
      // 验证文件大小
      if (file.size > 5 * 1024 * 1024) { // 5MB
        ElMessage.warning('文件大小不能超过5MB')
        return
      }
      
      // 读取文件并显示预览
      const reader = new FileReader()
      reader.onload = (e) => {
        // 更新用户头像
        userStore.updateAvatar(e.target.result)
        ElMessage.success('头像更新成功')
      }
      reader.readAsDataURL(file)
      
      // 清空文件输入，以便可以重新选择同一个文件
      event.target.value = ''
    }
    
    // 退出登录
    const handleLogout = () => {
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    }
    
    onMounted(() => {
      loadOrderHistory()
      resetEditForm()
    })
    
    return {
      router,
      userStore,
      editMode,
      editForm,
      currentUser,
      orderHistory,
      fileInput,
      formatDate,
      formatSeats,
      cancelEdit,
      saveUserInfo,
      handleAvatarUpload,
      handleLogout
    }
  }
}
</script>

<style scoped>
.about-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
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

/* 关于页面内容 */
.about-content {
  padding: 0 50px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.about-header {
  text-align: center;
  padding: 30px 0;
}

.about-header h1 {
  font-size: 32px;
  color: #303133;
  margin-bottom: 10px;
}

.about-header p {
  font-size: 18px;
  color: #606266;
}

/* 用户管理部分 */
.user-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.user-management h2 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 10px;
}

.user-management h3 {
  font-size: 20px;
  color: #303133;
  margin-bottom: 10px;
}

/* 用户信息部分 */
.user-info-section {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 表单样式 */
.user-info-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 40px;
  flex-wrap: wrap;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 280px;
  flex: 1;
}

.form-item label {
  font-size: 16px;
  color: #606266;
  font-weight: 500;
}

.form-value {
  font-size: 16px;
  color: #303133;
  padding: 8px 0;
}

.edit-input {
  width: 100%;
}

/* 头像上传 */
.avatar-row {
  align-items: flex-start;
}

.avatar-upload {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}

.user-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #dcdfe6;
}

/* 编辑操作按钮 */
.edit-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-start;
  margin-top: 10px;
}

/* 订单历史 */
.order-history-section {
  width: 100%;
}

.price {
  color: #f56c6c;
  font-weight: bold;
}

.empty-history {
  padding: 50px 0;
  text-align: center;
}

/* 系统信息 */
.system-info h2 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 10px;
}

.info-item {
  display: flex;
  margin-bottom: 15px;
  align-items: center;
}

.info-label {
  font-size: 16px;
  color: #606266;
  width: 100px;
  font-weight: 500;
}

.info-value {
  font-size: 16px;
  color: #303133;
}

/* 头像对话框样式 */
.avatar-dialog-content {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.large-avatar {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  object-fit: cover;
  position: relative;
}

.large-avatar::after {
  content: '用户头像';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(45deg);
  color: red;
  opacity: 0.5;
  font-size: 24px;
  font-weight: bold;
  pointer-events: none;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar {
    padding: 15px 20px;
  }
  
  .breadcrumb-container {
    padding: 20px;
  }
  
  .about-content {
    padding: 0 20px;
  }
  
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
  
  .form-item {
    min-width: 100%;
  }
}
</style>