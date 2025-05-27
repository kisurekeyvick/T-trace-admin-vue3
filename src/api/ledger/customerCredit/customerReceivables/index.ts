import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询客户应收账款、逾期账款分析分页
export const getLedgerCustomerArAnalysisPage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-ar-analysis/page`, params })
}

// 查询客户应收账款、逾期账款分析详情
export const getLedgerCustomerArAnalysis = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-ar-analysis/get?id=` + id })
}

// 新增客户应收账款、逾期账款分析
export const createLedgerCustomerArAnalysis = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-ar-analysis/create`, data })
}

// 修改客户应收账款、逾期账款分析
export const updateLedgerCustomerArAnalysis = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-ar-analysis/update`, data })
}

// 删除客户应收账款、逾期账款分析
export const deleteLedgerCustomerArAnalysis = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-ar-analysis/delete?id=` + id })
}

// 导出客户应收账款、逾期账款分析 Excel
export const exportLedgerCustomerArAnalysis = (params) => {
  return request.download({ url: `/trace/ledger-customer-ar-analysis/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-ar-analysis/getImportTemplate`, params })
}