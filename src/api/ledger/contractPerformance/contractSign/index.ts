import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同签订及评审过程管理分页
export const getLedgerContractSignReviewPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-sign-review/page`, params })
}

// 查询合同签订及评审过程管理详情
export const getLedgerContractSignReview = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-sign-review/get?id=` + id })
}

// 新增合同签订及评审过程管理
export const createLedgerContractSignReview = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-sign-review/create`, data })
}

// 修改合同签订及评审过程管理
export const updateLedgerContractSignReview = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-sign-review/update`, data })
}

// 删除合同签订及评审过程管理
export const deleteLedgerContractSignReview = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-sign-review/delete?id=` + id })
}

// 导出合同签订及评审过程管理 Excel
export const exportLedgerContractSignReview = (params) => {
  return request.download({ url: `/trace/ledger-contract-sign-review/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-sign-review/getImportTemplate`, params })
}
