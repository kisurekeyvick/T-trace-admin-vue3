import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同争议纠纷处理过程管理分页
export const getLedgerContractDisputePage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-dispute/page`, params })
}

// 查询合同争议纠纷处理过程管理详情
export const getLedgerContractDispute = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-dispute/get?id=` + id })
}

// 新增合同争议纠纷处理过程管理
export const createLedgerContractDispute = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-dispute/create`, data })
}

// 修改合同争议纠纷处理过程管理
export const updateLedgerContractDispute = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-dispute/update`, data })
}

// 删除合同争议纠纷处理过程管理
export const deleteLedgerContractDispute = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-dispute/delete?id=` + id })
}

// 导出合同争议纠纷处理过程管理 Excel
export const exportLedgerContractDispute = (params) => {
  return request.download({ url: `/trace/ledger-contract-dispute/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-dispute/getImportTemplate`, params })
}