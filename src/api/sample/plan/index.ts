import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【采样管理】【采样方案/采样管理】新增表单 */
export const createSamplePlan = (data: any) => {
  return request.post({ url: 'trace/sampling-plan/create', data })
}

/** 【采样管理】【采样方案/采样管理】更新表单 */
export const updateSamplePlan = (data: any) => {
  return request.put({ url: 'trace/sampling-plan/update', data })
}

/** 【采样管理】【采样方案/采样管理】分页 */
export const getSamplePlanList = (params: any) => {
  return request.get({ url: 'trace/sampling-plan/page', params })
}

/** 【采样管理】【采样方案/采样管理】删除 */
export const deleteSamplePlan = (id: number) => {
  return request.delete({ url: 'trace/sampling-plan/delete?id=' + id })
}

/** 【采样管理】【采样方案/采样管理】获取采样方案 */
export const getSamplePlan = (params: any) => {
  return request.get({ url: 'trace/sampling-plan/get', params })
}