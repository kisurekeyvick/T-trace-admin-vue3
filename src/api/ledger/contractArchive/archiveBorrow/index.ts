import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同借阅与归还信息管理分页
export const getLedgerContractLendingPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-lending/page`, params })
}

// 查询合同借阅与归还信息管理详情
export const getLedgerContractLending = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-lending/get?id=` + id })
}

// 新增合同借阅与归还信息管理
export const createLedgerContractLending = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-lending/create`, data })
}

// 修改合同借阅与归还信息管理
export const updateLedgerContractLending = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-lending/update`, data })
}

// 删除合同借阅与归还信息管理
export const deleteLedgerContractLending = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-lending/delete?id=` + id })
}

// 导出合同借阅与归还信息管理 Excel
export const exportLedgerContractLending = (params) => {
  return request.download({ url: `/trace/ledger-contract-lending/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-lending/getImportTemplate`, params })
}