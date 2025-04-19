import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【委托单】【委托单】新增方法因子 */
export const createEntrustFactor = (data: any) => {
  return request.post({ url: 'trace/entrust-contract-detection-factor/create', data })
}

/** 【委托单】【委托单】更新方法因子 */
export const updateEntrustFactor = (data: any) => {
  return request.put({ url: 'trace/entrust-contract-detection-factor/update', data })
}

/** 【委托单】【委托单】方法因子分页 */
export const getEntrustFactorList = (params: any) => {
  return request.get({ url: 'trace/entrust-contract-detection-factor/page', params })
}

/** 【委托单】【委托单】方法因子详情 */
export const getEntrustFactor = (params: any) => {
  return request.get({ url: 'trace/entrust-contract-detection-factor/get', params })
}

/** 【委托单】【委托单】删除方法因子 */
export const deleteEntrustFactor = (id: number) => {
  return request.delete({ url: 'trace/entrust-contract-detection-factor/delete?id=' + id })
}