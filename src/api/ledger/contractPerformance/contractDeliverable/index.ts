import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同标的物交付信息管理分页
export const getLedgerContractDeliveryPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-delivery/page`, params })
}

// 查询合同标的物交付信息管理详情
export const getLedgerContractDelivery = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-delivery/get?id=` + id })
}

// 新增合同标的物交付信息管理
export const createLedgerContractDelivery = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-delivery/create`, data })
}

// 修改合同标的物交付信息管理
export const updateLedgerContractDelivery = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-delivery/update`, data })
}

// 删除合同标的物交付信息管理
export const deleteLedgerContractDelivery = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-delivery/delete?id=` + id })
}

// 导出合同标的物交付信息管理 Excel
export const exportLedgerContractDelivery = (params) => {
  return request.download({ url: `/trace/ledger-contract-delivery/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-delivery/getImportTemplate`, params })
}