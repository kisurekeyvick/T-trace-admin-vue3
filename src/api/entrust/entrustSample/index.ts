import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【任务管理】【委托单】新增采样信息 */
export const createEntrustSampleDetail = (data: any) => {
  return request.post({ url: 'trace/entrust-contract-detection-detail/create', data })
}

/** 【任务管理】【委托单】更新采样信息 */
export const updateEntrustSampleDetail = (data: any) => {
  return request.put({ url: 'trace/entrust-contract-detection-detail/update', data })
}

/** 【任务管理】【委托单】采样信息分页 */
export const getEntrustSampleDetailList = (params: any) => {
  const finalParams = { ...params, qualityControl: false };
  return request.get({ url: 'trace/entrust-contract-detection-detail/page', params: finalParams })
}

/** 【任务管理】【委托单】采样信息详情 */
export const getEntrustSampleDetail = (params: any) => {
  return request.get({ url: 'trace/entrust-contract-detection-detail/get', params })
}

/** 【任务管理】【委托单】删除采样信息 */
export const deleteEntrustSampleDetail = (id: number) => {
  return request.delete({ url: 'trace/entrust-contract-detection-detail/delete?id=' + id })
}