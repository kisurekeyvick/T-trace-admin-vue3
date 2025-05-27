import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同结算过程管理分页
export const getLedgerContractSettlementPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-settlement/page`, params })
}

// 查询合同结算过程管理详情
export const getLedgerContractSettlement = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-settlement/get?id=` + id })
}

// 新增合同结算过程管理
export const createLedgerContractSettlement = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-settlement/create`, data })
}

// 修改合同结算过程管理
export const updateLedgerContractSettlement = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-settlement/update`, data })
}

// 删除合同结算过程管理
export const deleteLedgerContractSettlement = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-settlement/delete?id=` + id })
}

// 导出合同结算过程管理 Excel
export const exportLedgerContractSettlement = (params) => {
  return request.download({ url: `/trace/ledger-contract-settlement/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-settlement/getImportTemplate`, params })
}