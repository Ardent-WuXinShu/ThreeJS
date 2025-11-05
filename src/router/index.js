import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      hidden: true
    }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '首页',
          icon: 'House',
          affix: true
        }
      }
    ]
  },
  {
    path: '/system',
    component: () => import('@/layout/index.vue'),
    redirect: '/system/user',
    name: 'System',
    meta: {
      title: '系统管理',
      icon: 'Setting'
    },
    children: [
      {
        path: 'user',
        name: 'User',
        component: () => import('@/views/system/user/index.vue'),
        meta: {
          title: '用户管理',
          icon: 'User'
        }
      },
      {
        path: 'role',
        name: 'Role',
        component: () => import('@/views/system/role/index.vue'),
        meta: {
          title: '角色管理',
          icon: 'UserFilled'
        }
      },
      {
        path: 'menu',
        name: 'Menu',
        component: () => import('@/views/system/menu/index.vue'),
        meta: {
          title: '菜单管理',
          icon: 'List'
        }
      }
    ]
  },
  {
    path: '/example',
    component: () => import('@/layout/index.vue'),
    redirect: '/example/table',
    name: 'Example',
    meta: {
      title: '示例',
      icon: 'Document'
    },
    children: [
      {
        path: 'table',
        name: 'ExampleTable',
        component: () => import('@/views/example/table/index.vue'),
        meta: {
          title: '表格示例',
          icon: 'Grid'
        }
      },
      {
        path: 'form',
        name: 'ExampleForm',
        component: () => import('@/views/example/form/index.vue'),
        meta: {
          title: '表单示例',
          icon: 'Edit'
        }
      }
    ]
  },
  {
    path: '/threejs',
    component: () => import('@/layout/index.vue'),
    redirect: '/threejs/css2d',
    name: 'Threejs',
    meta: {
      title: 'Three.js',
      icon: 'Promotion'
    },
    children: [
      {
        path: 'css2d',
        name: 'ThreejsCss2d',
        component: () => import('@/views/threejs/css2d/index.vue'),
        meta: {
          title: 'CSS2D标签示例',
          icon: 'Document'
        }
      },
      {
        path: 'css3d',
        name: 'ThreejsCss3d',
        component: () => import('@/views/threejs/css3d/index.vue'),
        meta: {
          title: 'CSS3D混合示例',
          icon: 'View'
        }
      },
      {
        path: 'molecules',
        name: 'ThreejsMolecules',
        component: () => import('@/views/threejs/molecules/index.vue'),
        meta: {
          title: '分子结构示例',
          icon: 'Grid'
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

