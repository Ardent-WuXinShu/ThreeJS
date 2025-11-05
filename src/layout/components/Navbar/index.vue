<template>
  <div class="navbar">
    <div class="navbar-left">
      <el-icon class="collapse-icon" @click="toggleSidebar">
        <Fold v-if="!isCollapse" />
        <Expand v-else />
      </el-icon>
      <breadcrumb class="breadcrumb-container" />
    </div>
    <div class="navbar-right">
      <el-dropdown>
        <span class="user-info">
          <el-icon><User /></el-icon>
          <span>管理员</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>个人中心</el-dropdown-item>
            <el-dropdown-item>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Fold, Expand, User, ArrowDown } from '@element-plus/icons-vue'
import Breadcrumb from './Breadcrumb.vue'

const isCollapse = ref(false)

const toggleSidebar = () => {
  isCollapse.value = !isCollapse.value
  // 触发侧边栏折叠事件
  const sidebar = document.querySelector('.sidebar-container')
  const mainContainer = document.querySelector('.main-container')
  if (sidebar) {
    sidebar.classList.toggle('is-collapse')
  }
  if (mainContainer) {
    if (isCollapse.value) {
      mainContainer.style.marginLeft = '64px'
    } else {
      mainContainer.style.marginLeft = '210px'
    }
  }
}
</script>

<style scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
}

.navbar-left {
  display: flex;
  align-items: center;
}

.collapse-icon {
  font-size: 20px;
  cursor: pointer;
  margin-right: 16px;
}

.breadcrumb-container {
  display: inline-block;
}

.navbar-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 0 12px;
  height: 100%;
  transition: background 0.3s;
}

.user-info:hover {
  background: rgba(0, 0, 0, 0.025);
}
</style>

