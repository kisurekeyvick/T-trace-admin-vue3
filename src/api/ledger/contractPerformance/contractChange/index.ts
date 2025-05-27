import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同变更信息管理分页
export const getLedgerContractChangePage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-change/page`, params })
}

// 查询合同变更信息管理详情
export const getLedgerContractChange = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-change/get?id=` + id })
}

// 新增合同变更信息管理
export const createLedgerContractChange = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-change/create`, data })
}

// 修改合同变更信息管理
export const updateLedgerContractChange = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-change/update`, data })
}

// 删除合同变更信息管理
export const deleteLedgerContractChange = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-change/delete?id=` + id })
}

// 导出合同变更信息管理 Excel
export const exportLedgerContractChange = (params) => {
  return request.download({ url: `/trace/ledger-contract-change/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-change/getImportTemplate`, params })
}