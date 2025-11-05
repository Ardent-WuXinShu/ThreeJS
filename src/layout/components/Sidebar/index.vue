<template>
  <div class="sidebar-container" :class="{ 'is-collapse': isCollapse }">
    <div class="logo-container">
      <h1 class="logo-title" v-if="!isCollapse">若依管理系统</h1>
      <span class="logo-icon" v-else>R</span>
    </div>
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :unique-opened="false"
        :collapse-transition="false"
        mode="vertical"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <SidebarItem
          v-for="route in routes"
          :key="route.path"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ref } from 'vue'
import SidebarItem from './SidebarItem.vue'

const route = useRoute()
const router = useRouter()

const isCollapse = ref(false)

const activeMenu = computed(() => {
  const { meta, path } = route
  if (meta.activeMenu) {
    return meta.activeMenu
  }
  return path
})

const routes = computed(() => {
  // 获取所有路由，过滤掉隐藏的路由
  const allRoutes = router.options.routes
  return allRoutes.filter(route => {
    // 过滤掉隐藏的路由
    if (route.hidden || (route.meta && route.meta.hidden)) {
      return false
    }
    // 过滤掉登录页
    if (route.path === '/login') {
      return false
    }
    // 显示有children的路由（包括根路径下的dashboard）
    return route.children && route.children.length > 0
  })
})

// 暴露给父组件的方法
defineExpose({
  toggleCollapse: () => {
    isCollapse.value = !isCollapse.value
  },
  isCollapse
})
</script>

<style scoped>
.sidebar-container {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  width: 210px;
  height: 100%;
  background-color: #304156;
  transition: width 0.28s;
  z-index: 1001;
  overflow: hidden;
}

.sidebar-container.is-collapse {
  width: 64px;
}

.sidebar-container .logo-container {
  height: 50px;
  line-height: 50px;
  background-color: #2b2f3a;
  text-align: center;
  overflow: hidden;
}

.sidebar-container .logo-container .logo-title {
  margin: 0;
  color: #fff;
  font-weight: 600;
  font-size: 16px;
  vertical-align: middle;
}

.sidebar-container .logo-container .logo-icon {
  color: #fff;
  font-weight: 600;
  font-size: 20px;
}

.sidebar-container .scrollbar-wrapper {
  overflow-x: hidden !important;
}

.sidebar-container :deep(.el-menu) {
  border: none;
  height: 100%;
  width: 100% !important;
}

.sidebar-container :deep(.el-menu--collapse) {
  width: 64px;
}
</style>

