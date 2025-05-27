import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询客户年度授信管理分页
export const getLedgerCustomerCreditGrantPage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-credit-grant/page`, params })
}

// 查询客户年度授信管理详情
export const getLedgerCustomerCreditGrant = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-credit-grant/get?id=` + id })
}

// 新增客户年度授信管理
export const createLedgerCustomerCreditGrant = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-credit-grant/create`, data })
}

// 修改客户年度授信管理
export const updateLedgerCustomerCreditGrant = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-credit-grant/update`, data })
}

// 删除客户年度授信管理
export const deleteLedgerCustomerCreditGrant = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-credit-grant/delete?id=` + id })
}

// 导出客户年度授信管理 Excel
export const exportLedgerCustomerCreditGrant = (params) => {
  return request.download({ url: `/trace/ledger-customer-credit-grant/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-credit-grant/getImportTemplate`, params })
}
