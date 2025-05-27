import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同撤销信息管理分页
export const getLedgerContractCancelPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-cancel/page`, params })
}

// 查询合同撤销信息管理详情
export const getLedgerContractCancel = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-cancel/get?id=` + id })
}

// 新增合同撤销信息管理
export const createLedgerContractCancel = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-cancel/create`, data })
}

// 修改合同撤销信息管理
export const updateLedgerContractCancel = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-cancel/update`, data })
}

// 删除合同撤销信息管理
export const deleteLedgerContractCancel = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-cancel/delete?id=` + id })
}

// 导出合同撤销信息管理 Excel
export const exportLedgerContractCancel = (params) => {
  return request.download({ url: `/trace/ledger-contract-cancel/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-cancel/getImportTemplate`, params })
}