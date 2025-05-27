import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

export const getLedgerContractDestroyPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-destroy/page`, params })
}

// 查询合同销毁信息管理详情
export const getLedgerContractDestroy = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-destroy/get?id=` + id })
}

// 新增合同销毁信息管理
export const createLedgerContractDestroy = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-destroy/create`, data })
}

// 修改合同销毁信息管理
export const updateLedgerContractDestroy = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-destroy/update`, data })
}

// 删除合同销毁信息管理
export const deleteLedgerContractDestroy = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-destroy/delete?id=` + id })
}

// 导出合同销毁信息管理 Excel
export const exportLedgerContractDestroy = (params) => {
  return request.download({ url: `/trace/ledger-contract-destroy/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-destroy/getImportTemplate`, params })
}