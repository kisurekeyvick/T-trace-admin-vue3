import { Layout } from '@/utils/routerHelper'

const { t } = useI18n()
/**
 * redirect: noredirect        当设置 noredirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'          设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * meta : {
 hidden: true              当设置 true 的时候该路由不会再侧边栏出现 如404，login等页面(默认 false)

 alwaysShow: true          当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式，
 只有一个时，会将那个子路由当做根路由显示在侧边栏，
 若你想不管路由下面的 children 声明的个数都显示你的根路由，
 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，
 一直显示根路由(默认 false)

 title: 'title'            设置该路由在侧边栏和面包屑中展示的名字

 icon: 'svg-name'          设置该路由的图标

 noCache: true             如果设置为true，则不会被 <keep-alive> 缓存(默认 false)

 breadcrumb: false         如果设置为false，则不会在breadcrumb面包屑中显示(默认 true)

 affix: true               如果设置为true，则会一直固定在tag项中(默认 false)

 noTagsView: true          如果设置为true，则不会出现在tag中(默认 false)

 activeMenu: '/dashboard'  显示高亮的路由路径

 followAuth: '/dashboard'  跟随哪个路由进行权限过滤

 canTo: true               设置为true即使hidden为true，也依然可以进行路由跳转(默认 false)
 }
 **/
const remainingRouter: AppRouteRecordRaw[] = [
  {
    path: '/redirect',
    component: Layout,
    name: 'Redirect',
    children: [
      {
        path: '/redirect/:path(.*)',
        name: 'Redirect',
        component: () => import('@/views/Redirect/Redirect.vue'),
        meta: {}
      }
    ],
    meta: {
      hidden: true,
      noTagsView: true
    }
  },
  {
    path: '/',
    component: Layout,
    redirect: '/index',
    name: 'Home',
    meta: {},
    children: [
      {
        path: 'index',
        component: () => import('@/views/Home/Index.vue'),
        name: 'Index',
        meta: {
          title: t('router.home'),
          icon: 'ep:home-filled',
          noCache: false,
          affix: true
        }
      }
    ]
  },
  {
    path: '/organization',
    component: Layout,
    name: 'organization',
    meta: {
      title: '人员管理',
      icon: 'fa:sitemap',
      noCache: false,
    },
    children: [
      // {
      //   path: 'department',
      //   component: () => import('@/views/Organization/DepartmentManage/index.vue'),
      //   name: 'department',
      //   meta: {
      //     title: '部门管理',
      //     icon: 'fa-solid:chalkboard-teacher',
      //     noCache: false,
      //     affix: true
      //   }
      // },
      // {
      //   path: 'role',
      //   component: () => import('@/views/Organization/RoleManage/index.vue'),
      //   name: 'role',
      //   meta: {
      //     title: '角色管理',
      //     icon: 'fa:address-book',
      //     noCache: false,
      //     affix: true
      //   }
      // },
      {
        path: 'staff',
        component: () => import('@/views/Organization/StaffManage/index.vue'),
        name: 'staff',
        meta: {
          title: '人员管理',
          icon: 'ep:avatar',
          noCache: false,
          affix: true
        }
      },
    ]
  },
  {
    path: '/apparatus',
    component: Layout,
    name: 'apparatus',
    meta: {
      title: '仪器管理',
      icon: 'fa-solid:tools',
      noCache: false,
    },
    children: [
      {
        path: 'calibratorList',
        component: () => import('@/views/Apparatus/CalibratorListManage/index.vue'),
        name: 'calibrator',
        meta: {
          title: '校准仪管理',
          icon: 'fa:refresh',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'configList',
        component: () => import('@/views/Apparatus/ConfigListManage/index.vue'),
        name: 'configList',
        meta: {
          title: '采样仪管理',
          icon: 'ep:setting',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'recordList',
        // component: () => import('@/views/Apparatus/RecordListManage/index.vue'),
        name: 'recordList',
        meta: {
          title: '仪器记录管理',
          icon: 'fa:history',
          noCache: false,
          affix: true
        },
        children: [
          {
            path: 'useRecordList',
            component: () => import('@/views/Apparatus/UseRecordListManage/index.vue'),
            name: 'recordList',
            meta: {
              title: '使用记录',
              icon: 'fa-solid:receipt',
              noCache: false,
              affix: true
            },
          },
          {
            path: 'calibrateRecordList',
            component: () => import('@/views/Apparatus/CalibrateRecordListManage/index.vue'),
            name: 'calibrateRecordList',
            meta: {
              title: '校准记录',
              icon: 'fa:history',
              noCache: false,
              affix: true
            },
          },
          {
            path: 'warehouseRecordList',
            component: () => import('@/views/Apparatus/WarehouseRecordList/index.vue'),
            name: 'warehouseRecordList',
            meta: {
              title: '进出库记录',
              icon: 'fa:list-alt',
              noCache: false,
              affix: true
            },
          },
        ]
      },
    ]
  },
  {
    path: '/data',
    component: Layout,
    name: 'data',
    meta: {
      title: '数据管理',
      icon: 'fa:database',
      noCache: false,
    }, 
    children: [
      {
        path: 'dataStandardList',
        component: () => import('@/views/DataManage/DataStandardListManage/index.vue'),
        name: 'dataStandardList',
        meta: {
          title: '标准管理',
          icon: 'fa:server',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'detectionFactorList',
        component: () => import('@/views/DataManage/DetectionFactorListManage/index.vue'),
        name: 'detectionFactorList',
        meta: {
          title: '检测因子管理',
          icon: 'fa:cubes',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'sampleFactorList',
        component: () => import('@/views/DataManage/DataSampleFactorListManage/index.vue'),
        name: 'sampleFactorList',
        meta: {
          title: '采样介质管理',
          icon: 'fa:tags',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'dataFormList',
        component: () => import('@/views/DataManage/DataFormListManage/index.vue'),
        name: 'dataFormList',
        meta: {
          title: '表单模版管理',
          icon: 'fa:wpforms',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'dataMessageList',
        component: () => import('@/views/DataManage/DataMessageListManage/index.vue'),
        name: 'dataMessageList',
        meta: {
          title: '消息管理',
          icon: 'fa-solid:bell',
          noCache: false,
          affix: true
        }
      },
    ],
  },
  {
    path: '/custom',
    component: Layout,
    name: 'custom',
    meta: {
      title: '用户管理',
      icon: 'fa-solid:city',
      noCache: false,
    },
    children: [
      {
        path: 'customList',
        component: () => import('@/views/Custom/CustomListManage/index.vue'),
        name: 'customList',
        meta: {
          title: '客户管理',
          icon: 'fa-solid:id-card',
          noCache: false,
          affix: true
        }
      },
      // {
      //   path: 'tenementList',
      //   component: () => import('@/views/Error/developing.vue'),
      //   name: 'tenementList',
      //   meta: {
      //     title: '租户管理',
      //     icon: 'fa-solid:id-card',
      //     noCache: false,
      //     affix: true
      //   }
      // },
    ]
  },
  {
    path: '/sampleManage',
    component: Layout,
    name: 'sampleManage',
    meta: {
      title: '采样管理',
      icon: 'fa-solid:id-card-alt',
      noCache: false,
    },
    children: [
      {
        path: 'sampleFormConfiglist',
        component: () => import('@/views/Sample/SampleFormConfigList/index.vue'),
        name: 'sampleFormConfiglist',
        meta: {
          title: '采样模版配置',
          icon: 'ep:setting',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'sampleRecordlist',
        component: () => import('@/views/Sample/SampleRecordList/index.vue'),
        name: 'sampleRecordlist',
        meta: {
          title: '采样记录',
          icon: 'fa:history',
          noCache: false,
          affix: true
        }
      },
    ]
  },
  {
    path: '/task',
    component: Layout,
    name: 'task',
    meta: {
      title: '项目管理',
      icon: 'fa:tasks',
      noCache: false,
    },
    children: [
      {
        path: 'launchTask',
        component: () => import('@/views/Task/LaunchTask/index.vue'),
        name: 'launchTask',
        meta: {
          title: '发起任务',
          icon: 'fa:location-arrow',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'prefabricateTaskList',
        component: () => import('@/views/Task/PrefabricateTaskList/index.vue'),
        name: 'prefabricateTaskList',
        meta: {
          title: '预制任务',
          icon: 'fa:cog',
          noCache: false,
          affix: true
        }
      },
      {
        path: 'prefabricateTaskForm',
        component: () => import('@/views/Task/PrefabricateTaskList/PrefabricateFormPage/index.vue'),
        name: 'prefabricateTaskForm',
        meta: {
          title: '配置任务',
          icon: 'fa:cog',
          noCache: false,
          affix: true,
          hidden: true
        }
      },
      {
        path: 'taskList',
        component: () => import('@/views/Task/TaskList/index.vue'),
        name: 'taskList',
        meta: {
          title: '任务监控',
          icon: 'fa:desktop',
          noCache: false,
          affix: true
        }
      },
    ]
  },
  {
    path: '/user',
    component: Layout,
    name: 'UserInfo',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'profile',
        component: () => import('@/views/Profile/Index.vue'),
        name: 'Profile',
        meta: {
          canTo: true,
          hidden: true,
          noTagsView: false,
          icon: 'ep:user',
          title: t('common.profile')
        }
      },
      {
        path: 'notify-message',
        component: () => import('@/views/system/notify/my/index.vue'),
        name: 'MyNotifyMessage',
        meta: {
          canTo: true,
          hidden: true,
          noTagsView: false,
          icon: 'ep:message',
          title: '我的站内信'
        }
      }
    ]
  },
  {
    path: '/dict',
    component: Layout,
    name: 'dict',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'type/data/:dictType',
        component: () => import('@/views/system/dict/data/index.vue'),
        name: 'SystemDictData',
        meta: {
          title: '字典数据',
          noCache: true,
          hidden: true,
          canTo: true,
          icon: '',
          activeMenu: '/system/dict'
        }
      }
    ]
  },
  {
    path: '/job',
    component: Layout,
    name: 'JobL',
    meta: {
      hidden: true
    },
    children: [
      {
        path: 'job-log',
        component: () => import('@/views/infra/job/logger/index.vue'),
        name: 'InfraJobLog',
        meta: {
          noCache: true,
          hidden: true,
          canTo: true,
          icon: 'ep:edit',
          title: '调度日志',
          activeMenu: 'infra/job/index'
        }
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/Login/Login.vue'),
    name: 'Login',
    meta: {
      hidden: true,
      title: t('router.login'),
      noTagsView: true
    }
  },
  {
    path: '/sso',
    component: () => import('@/views/Login/Login.vue'),
    name: 'SSOLogin',
    meta: {
      hidden: true,
      title: t('router.login'),
      noTagsView: true
    }
  },
  {
    path: '/403',
    component: () => import('@/views/Error/403.vue'),
    name: 'NoAccess',
    meta: {
      hidden: true,
      title: '403',
      noTagsView: true
    }
  },
  {
    path: '/404',
    component: () => import('@/views/Error/404.vue'),
    name: 'NoFound',
    meta: {
      hidden: true,
      title: '404',
      noTagsView: true
    }
  },
  {
    path: '/500',
    component: () => import('@/views/Error/500.vue'),
    name: 'Error',
    meta: {
      hidden: true,
      title: '500',
      noTagsView: true
    }
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/Error/404.vue'),
    name: '',
    meta: {
      title: '404',
      hidden: true,
      breadcrumb: false
    }
  }
]

export default remainingRouter
