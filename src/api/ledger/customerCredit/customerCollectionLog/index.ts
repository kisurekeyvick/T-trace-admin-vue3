import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询商账催收记录分页
export const getLedgerCustomerCollectionRecordPage = (params: any) => {
  return request.get({ url: `/trace/ledger-customer-collection-record/page`, params })
}

// 查询商账催收记录详情
export const getLedgerCustomerCollectionRecord = (id: number) => {
  return request.get({ url: `/trace/ledger-customer-collection-record/get?id=` + id })
}

// 新增商账催收记录
export const createLedgerCustomerCollectionRecord = (data: any) => {
  return request.post({ url: `/trace/ledger-customer-collection-record/create`, data })
}

// 修改商账催收记录
export const updateLedgerCustomerCollectionRecord = (data: any) => {
  return request.put({ url: `/trace/ledger-customer-collection-record/update`, data })
}

// 删除商账催收记录
export const deleteLedgerCustomerCollectionRecord = (id: number) => {
  return request.delete({ url: `/trace/ledger-customer-collection-record/delete?id=` + id })
}

// 导出商账催收记录 Excel
export const exportLedgerCustomerCollectionRecord = (params) => {
  return request.download({ url: `/trace/ledger-customer-collection-record/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-customer-collection-record/getImportTemplate`, params })
}
