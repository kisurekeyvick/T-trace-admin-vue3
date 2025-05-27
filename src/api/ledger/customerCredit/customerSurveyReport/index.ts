import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询客户资信调查报告分页
export const getLedgerCustomerCreditSurveyPage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-credit-survey/page`, params })
}

// 查询客户资信调查报告详情
export const getLedgerCustomerCreditSurvey = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-credit-survey/get?id=` + id })
}

// 新增客户资信调查报告
export const createLedgerCustomerCreditSurvey = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-credit-survey/create`, data })
}

// 修改客户资信调查报告
export const updateLedgerCustomerCreditSurvey = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-credit-survey/update`, data })
}

// 删除客户资信调查报告
export const deleteLedgerCustomerCreditSurvey = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-credit-survey/delete?id=` + id })
}

// 导出客户资信调查报告 Excel
export const exportLedgerCustomerCreditSurvey = (params) => {
  return request.download({ url: `/trace/ledger-customer-credit-survey/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-credit-survey/getImportTemplate`, params })
}