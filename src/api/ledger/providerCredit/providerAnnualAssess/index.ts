import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询供应商年度资信评估分页
export const getLedgerSupplierYearlyEvaluationPage = (params: any) => {
  return request.get({ url: `/trace/ledger-supplier-yearly-evaluation/page`, params })
}

// 查询供应商年度资信评估详情
export const getLedgerSupplierYearlyEvaluation = (id: number) => {
  return request.get({ url: `/trace/ledger-supplier-yearly-evaluation/get?id=` + id })
}

// 新增供应商年度资信评估
export const createLedgerSupplierYearlyEvaluation = (data: any) => {
  return request.post({ url: `/trace/ledger-supplier-yearly-evaluation/create`, data })
}

// 修改供应商年度资信评估
export const updateLedgerSupplierYearlyEvaluation = (data: any) => {
  return request.put({ url: `/trace/ledger-supplier-yearly-evaluation/update`, data })
}

// 删除供应商年度资信评估
export const deleteLedgerSupplierYearlyEvaluation = (id: number) => {
  return request.delete({ url: `/trace/ledger-supplier-yearly-evaluation/delete?id=` + id })
}

// 导出供应商年度资信评估 Excel
export const exportLedgerSupplierYearlyEvaluation = (params) => {
  return request.download({ url: `/trace/ledger-supplier-yearly-evaluation/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: '/trace/ledger-supplier-yearly-evaluation/getImportTemplate', params })
}