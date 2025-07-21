import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【账目管理】【开票管理】新增 */
export const createInvoice = (data: any) => {
  return request.post({ url: 'trace/contract/invoice/create', data })
}

/** 【账目管理】【开票管理】更新 */
export const updateInvoice = (data: any) => {
  return request.put({ url: 'trace/contract/invoice/update', data })
}

/** 【账目管理】【开票管理】分页 */
export const getInvoiceList = (params: any) => {
  return request.get({ url: 'trace/contract/invoice/page', params })
}

/** 【账目管理】【开票管理】分页 */
export const getInvoiceDetail = (id: any) => {
  return request.get({ url: 'trace/contract/invoice/get?id=' + id })
}

/** 【账目管理】【开票管理】删除 */
export const deleteInvoice = (id: number) => {
  return request.delete({ url: 'trace/contract/invoice/delete?id=' + id})
}

/** 【账目管理】【开票管理】财务部更新合同开票信息 */
export const updateInvoiceByFinance = (data: any) => {
  return request.put({ url: 'trace/contract/invoice/updateInvoiceByFinance', data })
}



/** 【合同管理】 获得合同已开票的金额 */
export const getContractInvoicedAmount = (params: any) => {
  return request.get({ url: 'trace/contract/invoice/getInvoicedAmount', params,  })
}