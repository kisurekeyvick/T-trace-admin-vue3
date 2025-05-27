import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同解除信息管理分页
export const getLedgerContractTerminationPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-termination/page`, params })
}

// 查询合同解除信息管理详情
export const getLedgerContractTermination = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-termination/get?id=` + id })
}

// 新增合同解除信息管理
export const createLedgerContractTermination = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-termination/create`, data })
}

// 修改合同解除信息管理
export const updateLedgerContractTermination = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-termination/update`, data })
}

// 删除合同解除信息管理
export const deleteLedgerContractTermination = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-termination/delete?id=` + id })
}

// 导出合同解除信息管理 Excel
export const exportLedgerContractTermination = (params) => {
  return request.download({ url: `/trace/ledger-contract-termination/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-termination/getImportTemplate`, params })
}