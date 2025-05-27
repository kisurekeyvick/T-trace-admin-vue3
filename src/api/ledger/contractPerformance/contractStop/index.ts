import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同终止信息管理分页
export const getLedgerContractFinishPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-finish/page`, params })
}

// 查询合同终止信息管理详情
export const getLedgerContractFinish = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-finish/get?id=` + id })
}

// 新增合同终止信息管理
export const createLedgerContractFinish = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-finish/create`, data })
}

// 修改合同终止信息管理
export const updateLedgerContractFinish = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-finish/update`, data })
}

// 删除合同终止信息管理
export const deleteLedgerContractFinish = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-finish/delete?id=` + id })
}

// 导出合同终止信息管理 Excel
export const exportLedgerContractFinish = (params) => {
  return request.download({ url: `/trace/ledger-contract-finish/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-finish/getImportTemplate`, params })
}