import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询客户年度资信评估分页
export const getLedgerCustomerYearlyEvaluationPage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-yearly-evaluation/page`, params })
}

// 查询客户年度资信评估详情
export const getLedgerCustomerYearlyEvaluation = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-yearly-evaluation/get?id=` + id })
}

// 新增客户年度资信评估
export const createLedgerCustomerYearlyEvaluation = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-yearly-evaluation/create`, data })
}

// 修改客户年度资信评估
export const updateLedgerCustomerYearlyEvaluation = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-yearly-evaluation/update`, data })
}

// 删除客户年度资信评估
export const deleteLedgerCustomerYearlyEvaluation = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-yearly-evaluation/delete?id=` + id })
}

// 导出客户年度资信评估 Excel
export const exportLedgerCustomerYearlyEvaluation = (params) => {
  return request.download({ url: `/trace/ledger-customer-yearly-evaluation/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-yearly-evaluation/getImportTemplate`, params })
}