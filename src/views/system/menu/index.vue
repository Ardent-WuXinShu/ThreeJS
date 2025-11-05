<template>
  <div class="menu-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>菜单管理</span>
          <el-button type="primary" @click="handleAdd">新增菜单</el-button>
        </div>
      </template>
      <el-table :data="tableData" style="width: 100%">
        <el-table-column prop="menuName" label="菜单名称" />
        <el-table-column prop="orderNum" label="排序" width="100" />
        <el-table-column prop="path" label="路由地址" />
        <el-table-column prop="component" label="组件路径" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === '1' ? 'success' : 'danger'">
              {{ scope.row.status === '1' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default>
            <el-button type="primary" link>编辑</el-button>
            <el-button type="danger" link>删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const tableData = ref([
  {
    menuName: '系统管理',
    orderNum: 1,
    path: '/system',
    component: 'Layout',
    status: '1'
  },
  {
    menuName: '用户管理',
    orderNum: 1,
    path: '/system/user',
    component: 'system/user/index',
    status: '1'
  },
  {
    menuName: '角色管理',
    orderNum: 2,
    path: '/system/role',
    component: 'system/role/index',
    status: '1'
  }
])

const handleAdd = () => {
  ElMessage.success('新增菜单功能待实现')
}
</script>

<style scoped>
.menu-container {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: 600;
}
</style>

