import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询供应商信用信息档案分页
export const getLedgerSupplierCreditProfilePage = (params: any) => {
  return request.get({ url: `/trace/ledger-supplier-credit-profile/page`, params })
}

// 查询供应商信用信息档案详情
export const getLedgerSupplierCreditProfile = (id: number) => {
  return request.get({ url: `/trace/ledger-supplier-credit-profile/get?id=` + id })
}

// 新增供应商信用信息档案
export const createLedgerSupplierCreditProfile = (data: any) => {
  return request.post({ url: `/trace/ledger-supplier-credit-profile/create`, data })
}

// 修改供应商信用信息档案
export const updateLedgerSupplierCreditProfile = (data: any) => {
  return request.put({ url: `/trace/ledger-supplier-credit-profile/update`, data })
}

// 删除供应商信用信息档案
export const deleteLedgerSupplierCreditProfile = (id: number) => {
  return request.delete({ url: `/trace/ledger-supplier-credit-profile/delete?id=` + id })
}

// 导出供应商信用信息档案 Excel
export const exportLedgerSupplierCreditProfile = (params) => {
  return request.download({ url: `/trace/ledger-supplier-credit-profile/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: '/trace/ledger-supplier-credit-profile/getImportTemplate', params })
}