import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同交易主体履约信用评价分页
export const getLedgerContractPerformanceRatingPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-performance-rating/page`, params })
}

// 查询合同交易主体履约信用评价详情
export const getLedgerContractPerformanceRating = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-performance-rating/get?id=` + id })
}

// 新增合同交易主体履约信用评价
export const createLedgerContractPerformanceRating = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-performance-rating/create`, data })
}

// 修改合同交易主体履约信用评价
export const updateLedgerContractPerformanceRating = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-performance-rating/update`, data })
}

// 删除合同交易主体履约信用评价
export const deleteLedgerContractPerformanceRating = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-performance-rating/delete?id=` + id })
}

// 导出合同交易主体履约信用评价 Excel
export const exportLedgerContractPerformanceRating = (params) => {
  return request.download({ url: `/trace/ledger-contract-performance-rating/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-performance-rating/getImportTemplate`, params })
}