import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同遗损信息管理分页
export const getLedgerContractLossPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-loss/page`, params })
}

// 查询合同遗损信息管理详情
export const getLedgerContractLoss = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-loss/get?id=` + id })
}

// 新增合同遗损信息管理
export const createLedgerContractLoss = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-loss/create`, data })
}

// 修改合同遗损信息管理
export const updateLedgerContractLoss = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-loss/update`, data })
}

// 删除合同遗损信息管理
export const deleteLedgerContractLoss = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-loss/delete?id=` + id })
}

// 导出合同遗损信息管理 Excel
export const exportLedgerContractLoss = (params) => {
  return request.download({ url: `/trace/ledger-contract-loss/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-loss/getImportTemplate`, params })
}