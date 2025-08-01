import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同付款登记申请、审批管理分页
export const getLedgerContractPaymentApprovalPage =(params: any) => {
  return request.get({ url: `/trace/ledger-contract-payment-approval/page`, params })
}

// 查询合同付款登记申请、审批管理详情
export const getLedgerContractPaymentApproval =(id: number) => {
  return request.get({ url: `/trace/ledger-contract-payment-approval/get?id=` + id })
}

// 新增合同付款登记申请、审批管理
export const createLedgerContractPaymentApproval =(data: any) => {
  return request.post({ url: `/trace/ledger-contract-payment-approval/create`, data })
}

// 修改合同付款登记申请、审批管理
export const updateLedgerContractPaymentApproval =(data: any) => {
  return request.put({ url: `/trace/ledger-contract-payment-approval/update`, data })
}

// 删除合同付款登记申请、审批管理
export const deleteLedgerContractPaymentApproval =(id: number) => {
  return request.delete({ url: `/trace/ledger-contract-payment-approval/delete?id=` + id })
}

// 导出合同付款登记申请、审批管理 Excel
export const exportLedgerContractPaymentApproval =(params) => {
  return request.download({ url: `/trace/ledger-contract-payment-approval/export-excel`, params })
}

export const getImportTemplate =(params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-payment-approval/getImportTemplate`, params })
}
