import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询印章保管台账分页
export const getLedgerSealStoragePage = (params: any) => {
  return request.get({ url: `/trace/ledger-seal-storage/page`, params })
}

// 查询印章保管台账详情
export const getLedgerSealStorage = (id: number) => {
  return request.get({ url: `/trace/ledger-seal-storage/get?id=` + id })
}

// 新增印章保管台账
export const  createLedgerSealStorage = (data: any) => {
  return request.post({ url: `/trace/ledger-seal-storage/create`, data })
}

// 修改印章保管台账
export const updateLedgerSealStorage = (data: any) => {
  return request.put({ url: `/trace/ledger-seal-storage/update`, data })
}

// 删除印章保管台账
export const deleteLedgerSealStorage = (id: number) => {
  return request.delete({ url: `/trace/ledger-seal-storage/delete?id=` + id })
}

// 导出印章保管台账 Excel
export const exportLedgerSealStorage = (params) => {
  return request.download({ url: `/trace/ledger-seal-storage/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-seal-storage/getImportTemplate`, params })
}