import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同发票信息管理分页
export const getLedgerContractInvoicePage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-invoice/page`, params })
}

// 查询合同发票信息管理详情
export const getLedgerContractInvoice = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-invoice/get?id=` + id })
}

// 新增合同发票信息管理
export const createLedgerContractInvoice = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-invoice/create`, data })
}

// 修改合同发票信息管理
export const updateLedgerContractInvoice = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-invoice/update`, data })
}

// 删除合同发票信息管理
export const deleteLedgerContractInvoice = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-invoice/delete?id=` + id })
}

// 导出合同发票信息管理 Excel
export const exportLedgerContractInvoice = (params) => {
  return request.download({ url: `/trace/ledger-contract-invoice/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-invoice/getImportTemplate`, params })
}