import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询客户信用信息档案分页
export const getLedgerCustomerCreditProfilePage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-credit-profile/page`, params })
}

// 查询客户信用信息档案详情
export const getLedgerCustomerCreditProfile = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-credit-profile/get?id=` + id })
}

// 新增客户信用信息档案
export const createLedgerCustomerCreditProfile = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-credit-profile/create`, data })
}

// 修改客户信用信息档案
export const updateLedgerCustomerCreditProfile = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-credit-profile/update`, data })
}

// 删除客户信用信息档案
export const deleteLedgerCustomerCreditProfile = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-credit-profile/delete?id=` + id })
}

// 导出客户信用信息档案 Excel
export const exportLedgerCustomerCreditProfile = (params) => {
  return request.download({ url: `/trace/ledger-customer-credit-profile/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-credit-profile/getImportTemplate`, params })
}
