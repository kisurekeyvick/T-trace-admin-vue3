import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【账目管理】【回款管理】新增 */
export const createReturnPayment = (data: any) => {
  return request.post({ url: 'trace/contract/returnPayment/create', data })
}

/** 【账目管理】【回款管理】更新 */
export const updateReturnPayment = (data: any) => {
  return request.put({ url: 'trace/contract/returnPayment/update', data })
}

/** 【账目管理】【回款管理】分页 */
export const getReturnPaymentList = (params: any) => {
  return request.get({ url: 'trace/contract/returnPayment/page', params })
}

/** 【账目管理】【回款管理】删除 */
export const deleteReturnPayment = (id: number) => {
  return request.delete({ url: 'trace/contract/returnPayment/delete?id=' + id})
}
