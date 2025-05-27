import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同履约风险监测分页
export const getLedgerContractRiskMonitorPage = (params: any) => {
  return request.get({ url: `/trace/ledger-contract-risk-monitor/page`, params })
}

// 查询合同履约风险监测详情
export const getLedgerContractRiskMonitor = (id: number) => {
  return request.get({ url: `/trace/ledger-contract-risk-monitor/get?id=` + id })
}

// 新增合同履约风险监测
export const createLedgerContractRiskMonitor = (data: any) => {
  return request.post({ url: `/trace/ledger-contract-risk-monitor/create`, data })
}

// 修改合同履约风险监测
export const updateLedgerContractRiskMonitor = (data: any) => {
  return request.put({ url: `/trace/ledger-contract-risk-monitor/update`, data })
}

// 删除合同履约风险监测
export const deleteLedgerContractRiskMonitor = (id: number) => {
  return request.delete({ url: `/trace/ledger-contract-risk-monitor/delete?id=` + id })
}

// 导出合同履约风险监测 Excel
export const exportLedgerContractRiskMonitor = (params) => {
  return request.download({ url: `/trace/ledger-contract-risk-monitor/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-contract-risk-monitor/getImportTemplate`, params })
}