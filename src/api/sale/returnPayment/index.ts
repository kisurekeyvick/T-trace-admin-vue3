import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【账目管理】【收款登记】新增 */
export const createReturnPayment = (data: any) => {
  return request.post({ url: 'trace/contract/receivables/create', data })
}

/** 【账目管理】【收款登记】更新 */
export const updateReturnPayment = (data: any) => {
  return request.put({ url: 'trace/contract/receivables/update', data })
}

/** 【账目管理】【收款登记】分页 */
export const getReturnPaymentList = (params: any) => {
  return request.get({ url: 'trace/contract/receivables/page', params })
}

/** 【账目管理】【收款登记】分页 */
export const getReturnPaymentDetail = (id: string) => {
  return request.get({ url: 'trace/contract/receivables/get?id=' + id })
}

/** 【账目管理】【收款登记】删除 */
export const deleteReturnPayment = (id: number) => {
  return request.delete({ url: 'trace/contract/receivables/delete?id=' + id})
}
