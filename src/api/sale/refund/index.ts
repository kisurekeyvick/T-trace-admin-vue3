import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【账目管理】【退款管理】新增 */
export const createRefund = (data: any) => {
  return request.post({ url: 'trace/contract/refund/create', data })
}

/** 【账目管理】【退款管理】更新 */
export const updateRefund = (data: any) => {
  return request.put({ url: 'trace/contract/refund/update', data })
}

/** 【账目管理】【退款管理】分页 */
export const getRefundList = (params: any) => {
  return request.get({ url: 'trace/contract/refund/page', params })
}

/** 【账目管理】【退款管理】分页 */
export const getRefundDetail = (id: any) => {
  return request.get({ url: 'trace/contract/refund/get?id=' + id})
}

/** 【账目管理】【退款管理】删除 */
export const deleteRefund = (id: number) => {
  return request.delete({ url: 'trace/contract/refund/delete?id=' + id})
}

/** 【账目管理】【退款管理】财务部更新退款开票信息 */
export const updateRefundByFinance = (data: any) => {
  return request.put({ url: 'trace/contract/refund/updateByFinance', data })
}