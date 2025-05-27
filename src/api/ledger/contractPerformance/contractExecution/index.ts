import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同履约信息管理分页
export const getLedgerContractPerformancePage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-performance/page`, params })
}

// 查询合同履约信息管理详情
export const getLedgerContractPerformance = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-performance/get?id=` + id })
}

// 新增合同履约信息管理
export const createLedgerContractPerformance = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-performance/create`, data })
}

// 修改合同履约信息管理
export const updateLedgerContractPerformance = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-performance/update`, data })
}

// 删除合同履约信息管理
export const deleteLedgerContractPerformance = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-performance/delete?id=` + id })
}

// 导出合同履约信息管理 Excel
export const exportLedgerContractPerformance = (params) => {
  return request.download({ url: `/trace/ledger-contract-performance/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-performance/getImportTemplate`, params })
}