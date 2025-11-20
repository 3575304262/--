import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

// 懒加载路由
const Login = () => import('../views/Login.vue')
const Register = () => import('../views/Register.vue')
const Home = () => import('../views/Home.vue')
const MovieDetail = () => import('../views/MovieDetail.vue')
const Booking = () => import('../views/Booking.vue')
const OrderConfirm = () => import('../views/OrderConfirm.vue')
const About = () => import('../views/About.vue')

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { 
    path: '/home', 
    name: 'Home', 
    component: Home,
    meta: { requiresAuth: true }
  },
  { 
    path: '/movie/:id', 
    name: 'MovieDetail', 
    component: MovieDetail,
    meta: { requiresAuth: true },
    props: true
  },
  { 
    path: '/booking/:movieId', 
    name: 'Booking', 
    component: Booking,
    meta: { requiresAuth: true },
    props: true
  },
  { 
    path: '/order-confirm', 
    name: 'OrderConfirm', 
    component: OrderConfirm,
    meta: { requiresAuth: true }
  },
  { 
    path: '/about', 
    name: 'About', 
    component: About,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  
  if (requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  } else {
    next()
  }
})

export default router