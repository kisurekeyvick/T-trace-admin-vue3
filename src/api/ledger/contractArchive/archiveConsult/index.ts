import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同查阅信息管理分页
export const getLedgerContractQueryPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-query/page`, params })
}

// 查询合同查阅信息管理详情
export const getLedgerContractQuery = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-query/get?id=` + id })
}

// 新增合同查阅信息管理
export const createLedgerContractQuery = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-query/create`, data })
}

// 修改合同查阅信息管理
export const updateLedgerContractQuery = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-query/update`, data })
}

// 删除合同查阅信息管理
export const deleteLedgerContractQuery = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-query/delete?id=` + id })
}

// 导出合同查阅信息管理 Excel
export const exportLedgerContractQuery = (params) => {
  return request.download({ url: `/trace/ledger-contract-query/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-query/getImportTemplate`, params })
}