import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

// 查询合同章使用登记台账分页
export const getLedgerSealRegisterPage = (params: any) => {
  return request.get({ url: `/trace/ledger-seal-register/page`, params })
}

// 查询合同章使用登记台账详情
export const getLedgerSealRegister = (id: number) => {
  return request.get({ url: `/trace/ledger-seal-register/get?id=` + id })
}

// 新增合同章使用登记台账
export const createLedgerSealRegister = (data: any) => {
  return request.post({ url: `/trace/ledger-seal-register/create`, data })
}

// 修改合同章使用登记台账
export const updateLedgerSealRegister = (data: any) => {
  return request.put({ url: `/trace/ledger-seal-register/update`, data })
}

// 删除合同章使用登记台账
export const deleteLedgerSealRegister = (id: number) => {
  return request.delete({ url: `/trace/ledger-seal-register/delete?id=` + id })
}

// 导出合同章使用登记台账 Excel
export const exportLedgerSealRegister = (params) => {
  return request.download({ url: `/trace/ledger-seal-register/export-excel`, params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/ledger-seal-register/getImportTemplate`, params })
}
