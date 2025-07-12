import request from '@/config/axios'

// 印章管理 VO
export interface SealManageVO {
  sealName: string // 印章名称
  sealImagePath: string // 印章图片路径
  sealHeight: number // 印章高度（像素）
  sealWidth: number // 印章宽度（像素）
  description: string // 描述
  sealKeeperId: number // 保管人ID
  sealKeeperName: string // 保管人姓名
  status: number // 状态
}

// 印章管理 API
export const SealManageApi = {
  // 查询印章管理分页
  getSealManagePage: async (params: any) => {
    return await request.get({ url: `/trace/seal-manage/page`, params })
  },

  // 查询印章管理详情
  getSealManage: async (id: number) => {
    return await request.get({ url: `/trace/seal-manage/get?id=` + id })
  },

  // 新增印章管理
  createSealManage: async (data: SealManageVO) => {
    return await request.post({ url: `/trace/seal-manage/create`, data })
  },

  // 修改印章管理
  updateSealManage: async (data: SealManageVO) => {
    return await request.put({ url: `/trace/seal-manage/update`, data })
  },

  // 删除印章管理
  deleteSealManage: async (id: number) => {
    return await request.delete({ url: `/trace/seal-manage/delete?id=` + id })
  },

  // 导出印章管理 Excel
  exportSealManage: async (params) => {
    return await request.download({ url: `/trace/seal-manage/export-excel`, params })
  }
}