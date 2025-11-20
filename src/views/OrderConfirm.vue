<template>
  <div class="order-confirm-container">
    <!-- 全局导航栏 -->
    <Navbar />

    <!-- 面包屑 -->
    <div class="breadcrumb-container">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item><router-link to="/home">首页</router-link></el-breadcrumb-item>
        <el-breadcrumb-item>
          <router-link v-if="orderData?.movieId" :to="{ name: 'MovieDetail', params: { id: orderData.movieId } }">电影详情</router-link>
          <span v-else>电影详情</span>
        </el-breadcrumb-item>
        <el-breadcrumb-item>
          <router-link v-if="orderData?.movieId" to="/booking" :query="{ movieId: orderData.movieId }">选座购票</router-link>
          <span v-else>选座购票</span>
        </el-breadcrumb-item>
        <el-breadcrumb-item>订单确认</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 订单信息 -->
    <div class="order-info-container">
      <h2>订单信息确认</h2>
      
      <div class="order-info" v-if="orderData">
        <div class="info-row">
          <span class="label">电影名称：</span>
          <span class="value">{{ orderData.movieTitle }}</span>
        </div>
        
        <div class="info-row">
          <span class="label">单价：</span>
          <span class="value">¥{{ orderData.price }}/张</span>
        </div>
        
        <div class="info-row">
          <span class="label">已选座位：</span>
          <span class="value">{{ formatSeats(orderData.selectedSeats) }}</span>
        </div>
        
        <div class="info-row">
          <span class="label">数量：</span>
          <span class="value">{{ orderData.count }}张</span>
        </div>
        
        <div class="info-row">
          <span class="label">总价：</span>
          <span class="value price">¥{{ orderData.totalPrice }}</span>
        </div>
        
        <div class="info-row">
          <span class="label">联系人：</span>
          <span class="value">{{ orderData.username }}</span>
        </div>
        
        <div class="info-row">
          <span class="label">联系电话：</span>
          <el-input 
            v-model="phoneNumber" 
            placeholder="请输入联系电话"
            type="tel"
            maxlength="11"
            class="phone-input"
          />
        </div>
        
        <div class="info-row">
          <span class="label">备注：</span>
          <el-input 
            v-model="remark" 
            placeholder="选填，请输入备注信息"
            type="textarea"
            :rows="2"
            maxlength="100"
            show-word-limit
            class="remark-input"
          />
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div v-if="orderData" class="action-buttons">
      <el-button size="large" @click="goBack">返回修改</el-button>
      <el-button type="primary" size="large" @click="confirmOrder">确认订单</el-button>
    </div>

    <!-- 订单二维码对话框 -->
    <el-dialog
      v-model="showQRCodeDialog"
      title="订单二维码"
      width="40%"
      :before-close="handleDialogClose"
    >
      <div v-if="orderData" class="qrcode-content">
        <div class="qrcode-container">
          <img :src="qrcodeUrl" alt="订单二维码" />
        </div>
        <div class="qrcode-info">
          <h3>订单信息</h3>
          <p>电影：{{ orderData.movieTitle }}</p>
          <p>座位：{{ formatSeats(orderData.selectedSeats) }}</p>
          <p>数量：{{ orderData.count }}张</p>
          <p>总价：¥{{ orderData.totalPrice }}</p>
          <p>订单号：{{ orderId }}</p>
          <p class="tips">请保存二维码，入场时出示</p>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="completeOrder">完成</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import QRCode from 'qrcode'
import Navbar from '../components/Navbar.vue'

export default {
  name: 'OrderConfirm',
  components: {
    Navbar
  },
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const orderData = ref(null)
    const phoneNumber = ref('')
    const remark = ref('')
    const showQRCodeDialog = ref(false)

    const qrcodeUrl = ref('')
    const orderId = ref('')
    
    // 从sessionStorage获取订单数据
    const loadOrderData = () => {
      const storedOrder = sessionStorage.getItem('currentOrder')
      if (storedOrder) {
        orderData.value = JSON.parse(storedOrder)
        // 初始化电话号码（如果用户有）
        phoneNumber.value = orderData.value.phone || userStore.currentUser?.phone || ''
      } else {
        ElMessage.error('未找到订单信息')
        router.push('/home')
      }
    }
    
    // 格式化座位号显示
    const formatSeats = (seats) => {
      if (!seats || seats.length === 0) return '无'
      return seats.join(', ')
    }
    
    // 生成订单号
    const generateOrderId = () => {
      const timestamp = Date.now()
      const random = Math.floor(Math.random() * 1000)
      return `ORD${timestamp}${random}`
    }
    
    // 生成二维码
    const generateQRCode = async () => {
      try {
        // 准备二维码内容
        const orderInfo = {
          orderId: orderId.value,
          movieTitle: orderData.value.movieTitle,
          selectedSeats: orderData.value.selectedSeats,
          count: orderData.value.count,
          totalPrice: orderData.value.totalPrice,
          username: orderData.value.username,
          phone: phoneNumber.value,
          remark: remark.value,
          createTime: new Date().toISOString()
        }
        
        // 生成二维码URL
        const qrContent = JSON.stringify(orderInfo)
        qrcodeUrl.value = await QRCode.toDataURL(qrContent, {
          width: 200,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        })
        
        // 显示二维码对话框
        showQRCodeDialog.value = true
      } catch (error) {
        console.error('生成二维码失败:', error)
        ElMessage.error('生成二维码失败，请重试')
      }
    }
    
    // 确认订单
    const confirmOrder = () => {
      if (!phoneNumber.value) {
        ElMessage.warning('请输入联系电话')
        return
      }
      
      // 显示确认框
      ElMessageBox.confirm(
        '确定提交订单吗？',
        '提交订单',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        // 生成订单号
        orderId.value = generateOrderId()
        
        // 生成二维码
        generateQRCode()
        
        ElMessage.success('订单提交成功')
      }).catch(() => {
        // 取消提交
      })
    }
    
    // 返回修改
    const goBack = () => {
      if (orderData.value?.movieId) {
        router.push({
          path: '/booking',
          query: { movieId: orderData.value.movieId }
        })
      } else {
        router.push('/home')
      }
    }
    
    // 完成订单
    const completeOrder = () => {
      // 保存订单到sessionStorage（模拟订单历史）
      const orderHistory = JSON.parse(sessionStorage.getItem('orderHistory') || '[]')
      orderHistory.push({
        ...orderData.value,
        orderId: orderId.value,
        phone: phoneNumber.value,
        remark: remark.value,
        createTime: new Date().toISOString()
      })
      sessionStorage.setItem('orderHistory', JSON.stringify(orderHistory))
      
      // 清除当前订单
      sessionStorage.removeItem('currentOrder')
      
      showQRCodeDialog.value = false
      
      ElMessage.success('订单已完成')
      
      // 跳转到首页
      router.push('/home')
    }
    
    // 处理对话框关闭
    const handleDialogClose = () => {
      // 确认是否真的要关闭
      ElMessageBox.confirm(
        '确定要关闭吗？订单将被保留',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'info'
        }
      ).then(() => {
        showQRCodeDialog.value = false
      }).catch(() => {
        // 不关闭对话框
      })
    }
    
    // 退出登录
    const handleLogout = () => {
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    }
    
    onMounted(() => {
      loadOrderData()
    })
    
    return {
      router,
      userStore,
      orderData,
      phoneNumber,
      remark,
      showQRCodeDialog,
      qrcodeUrl,
      orderId,
      formatSeats,
      confirmOrder,
      goBack,
      completeOrder,
      handleDialogClose,
      handleLogout
    }
  }
}
</script>

<style scoped>
.order-confirm-container {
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

/* 订单信息容器 */
.order-info-container {
  background-color: #fff;
  margin: 0 50px;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.order-info-container h2 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 30px;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 10px;
}

/* 订单信息行 */
.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.label {
  width: 100px;
  font-size: 16px;
  color: #606266;
  flex-shrink: 0;
}

.value {
  font-size: 16px;
  color: #303133;
}

.value.price {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

/* 输入框样式 */
.phone-input,
.remark-input {
  flex: 1;
  max-width: 500px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
}

/* 二维码内容 */
.qrcode-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}

.qrcode-container {
  padding: 20px;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.qrcode-container img {
  width: 200px;
  height: 200px;
}

.qrcode-info {
  text-align: center;
}

.qrcode-info h3 {
  font-size: 20px;
  color: #303133;
  margin-bottom: 15px;
}

.qrcode-info p {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.qrcode-info .tips {
  font-size: 14px;
  color: #f56c6c;
  font-weight: 500;
  margin-top: 15px;
}

/* 主容器样式 */

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar {
    padding: 15px 20px;
  }
  
  .breadcrumb-container {
    padding: 20px;
  }
  
  .order-info-container {
    margin: 0 20px;
    padding: 20px;
  }
  
  .info-row {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .label {
    width: 100%;
    margin-bottom: 5px;
  }
  
  .phone-input,
  .remark-input {
    max-width: 100%;
  }
}
</style>