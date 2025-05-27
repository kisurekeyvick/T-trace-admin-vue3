import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询供应商商账管理分页
export const getLedgerSupplierAccountPage = (params: any) => {
  return request.get({ url: `/trace/ledger-supplier-account/page`, params })
}

// 查询供应商商账管理详情
export const getLedgerSupplierAccount = (id: number) => {
  return request.get({ url: `/trace/ledger-supplier-account/get?id=` + id })
}

// 新增供应商商账管理
export const createLedgerSupplierAccount = (data: any) => {
  return request.post({ url: `/trace/ledger-supplier-account/create`, data })
}

// 修改供应商商账管理
export const updateLedgerSupplierAccount = (data: any) => {
  return request.put({ url: `/trace/ledger-supplier-account/update`, data })
}

// 删除供应商商账管理
export const deleteLedgerSupplierAccount = (id: number) => {
  return request.delete({ url: `/trace/ledger-supplier-account/delete?id=` + id })
}

// 导出供应商商账管理 Excel
export const exportLedgerSupplierAccount = (params) => {
  return request.download({ url: `/trace/ledger-supplier-account/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-supplier-account/getImportTemplate`, params })
}