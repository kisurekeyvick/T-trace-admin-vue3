import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同履约保证信息管理分页
export const getLedgerContractGuaranteePage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-guarantee/page`, params })
}

// 查询合同履约保证信息管理详情
export const getLedgerContractGuarantee = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-guarantee/get?id=` + id })
}

// 新增合同履约保证信息管理
export const createLedgerContractGuarantee = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-guarantee/create`, data })
}

// 修改合同履约保证信息管理
export const updateLedgerContractGuarantee = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-guarantee/update`, data })
}

// 删除合同履约保证信息管理
export const deleteLedgerContractGuarantee = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-guarantee/delete?id=` + id })
}

// 导出合同履约保证信息管理 Excel
export const exportLedgerContractGuarantee = (params) => {
  return request.download({ url: `/trace/ledger-contract-guarantee/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-guarantee/getImportTemplate`, params })
}