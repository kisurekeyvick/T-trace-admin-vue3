import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询客户风险评估及分类处置分页
export const getLedgerCustomerRiskDisposalPage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-risk-disposal/page`, params })
}

// 查询客户风险评估及分类处置详情
export const getLedgerCustomerRiskDisposal = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-risk-disposal/get?id=` + id })
}

// 新增客户风险评估及分类处置
export const createLedgerCustomerRiskDisposal = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-risk-disposal/create`, data })
}

// 修改客户风险评估及分类处置
export const updateLedgerCustomerRiskDisposal = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-risk-disposal/update`, data })
}

// 删除客户风险评估及分类处置
export const deleteLedgerCustomerRiskDisposal = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-risk-disposal/delete?id=` + id })
}

// 导出客户风险评估及分类处置 Excel
export const exportLedgerCustomerRiskDisposal = (params) => {
  return request.download({ url: `/trace/ledger-customer-risk-disposal/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-risk-disposal/getImportTemplate`, params })
}
