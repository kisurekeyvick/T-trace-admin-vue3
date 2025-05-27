import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询供应商资信调查报告分页
export const getLedgerSupplierCreditSurveyPage = (params: any) => {
  return request.get({ url: `/trace/ledger-supplier-credit-survey/page`, params })
}

// 查询供应商资信调查报告详情
export const getLedgerSupplierCreditSurvey = (id: number) => {
  return request.get({ url: `/trace/ledger-supplier-credit-survey/get?id=` + id })
}

// 新增供应商资信调查报告
export const createLedgerSupplierCreditSurvey = (data: any) => {
  return request.post({ url: `/trace/ledger-supplier-credit-survey/create`, data })
}

// 修改供应商资信调查报告
export const updateLedgerSupplierCreditSurvey = (data: any) => {
  return request.put({ url: `/trace/ledger-supplier-credit-survey/update`, data })
}

// 删除供应商资信调查报告
export const deleteLedgerSupplierCreditSurvey = (id: number) => {
  return request.delete({ url: `/trace/ledger-supplier-credit-survey/delete?id=` + id })
}

// 导出供应商资信调查报告 Excel
export const exportLedgerSupplierCreditSurvey = (params) => {
  return request.download({ url: `/trace/ledger-supplier-credit-survey/export-excel`, params })
}

export const getImportTemplate = (params: any ={}) => {
  return request.download({ url: `/trace/ledger-supplier-credit-survey/getImportTemplate`, params })
}
