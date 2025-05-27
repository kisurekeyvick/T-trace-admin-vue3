import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询供应商风险评估及分类处置分页
export const getLedgerSupplierRiskDisposalPage = (params: any) => {
  return request.get({ url: `/trace/ledger-supplier-risk-disposal/page`, params })
}

// 查询供应商风险评估及分类处置详情
export const getLedgerSupplierRiskDisposal = (id: number) => {
  return request.get({ url: `/trace/ledger-supplier-risk-disposal/get?id=` + id })
}

// 新增供应商风险评估及分类处置
export const createLedgerSupplierRiskDisposal = (data: any) => {
  return request.post({ url: `/trace/ledger-supplier-risk-disposal/create`, data })
}

// 修改供应商风险评估及分类处置
export const updateLedgerSupplierRiskDisposal = (data: any) => {
  return request.put({ url: `/trace/ledger-supplier-risk-disposal/update`, data })
}

// 删除供应商风险评估及分类处置
export const deleteLedgerSupplierRiskDisposal = (id: number) => {
  return request.delete({ url: `/trace/ledger-supplier-risk-disposal/delete?id=` + id })
}

// 导出供应商风险评估及分类处置 Excel
export const exportLedgerSupplierRiskDisposal = (params) => {
  return request.download({ url: `/trace/ledger-supplier-risk-disposal/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-supplier-risk-disposal/getImportTemplate`, params })
}