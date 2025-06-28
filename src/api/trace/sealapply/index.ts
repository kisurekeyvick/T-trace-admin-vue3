import request from '@/config/axios'

// 用印申请 VO
export interface SealApplyVO {
  id: number // 主键ID
  serialNo: string // 序号
  applyDate: string // 申请日期
  sealDate: string // 用印日期
  applyFileName: string // 申请用印文件名称
  preSealFilePath: string // 用印前文件路径
  postSealFilePath: string // 已用印后文件路径
  sealType: string // 用印类型
  isESeal: boolean // 是否电子用印
  applicant: string // 申请人
  approver: string // 审批人
  approvalResult: string // 审批结果
  approvalDate: string // 审批日期
  processInstanceId: string // 流程实例的编号
}

// 用印申请 API
export const SealApplyApi = {
  // 查询用印申请分页
  getSealApplyPage: async (params: any) => {
    return await request.get({ url: `/trace/seal-apply/page`, params })
  },

  // 查询用印申请详情
  getSealApply: async (id: number) => {
    return await request.get({ url: `/trace/seal-apply/get?id=` + id })
  },

  // 新增用印申请
  createSealApply: async (data: SealApplyVO) => {
    return await request.post({ url: `/trace/seal-apply/create`, data })
  },

  // 修改用印申请
  updateSealApply: async (data: SealApplyVO) => {
    return await request.put({ url: `/trace/seal-apply/update`, data })
  },

  // 删除用印申请
  deleteSealApply: async (id: number) => {
    return await request.delete({ url: `/trace/seal-apply/delete?id=` + id })
  },

  // 导出用印申请 Excel
  exportSealApply: async (params) => {
    return await request.download({ url: `/trace/seal-apply/export-excel`, params })
  }
}