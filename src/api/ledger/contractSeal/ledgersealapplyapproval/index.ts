import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同用印申请、审批管理分页
export const getLedgerSealApplyApprovalPage = (params: any) => {
  return  request.get({ url: `/trace/ledger-seal-apply-approval/page`, params })
}

// 查询合同用印申请、审批管理详情
export const getLedgerSealApplyApproval = (id: number) => {
  return  request.get({ url: `/trace/ledger-seal-apply-approval/get?id=` + id })
}

// 新增合同用印申请、审批管理
export const  createLedgerSealApplyApproval = (data: any) => {
  return  request.post({ url: `/trace/ledger-seal-apply-approval/create`, data })
}

// 修改合同用印申请、审批管理
export const  updateLedgerSealApplyApproval = (data: any) => {
  return  request.put({ url: `/trace/ledger-seal-apply-approval/update`, data })
}

// 删除合同用印申请、审批管理
export const  deleteLedgerSealApplyApproval = (id: number) => {
  return  request.delete({ url: `/trace/ledger-seal-apply-approval/delete?id=` + id })
}

// 导出合同用印申请、审批管理 Excel
export const exportLedgerSealApplyApproval = (params) => {
  return  request.download({ url: `/trace/ledger-seal-apply-approval/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return  request.download({ url: `/trace/ledger-seal-apply-approval/getImportTemplate`, params })
}