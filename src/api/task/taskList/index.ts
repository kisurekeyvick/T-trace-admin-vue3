import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【任务管理】新增发起任务 */
export const createTaskProject = (data: any) => {
  return request.post({ url: 'trace/entrust-contract-detection-detail/create', data })
}

/** 【任务管理】更新发起任务 */
export const updateTaskProject = (data: any) => {
  return request.put({ url: 'trace/entrust-contract-detection-detail/update', data })
}

/** 【任务管理】分页 */
export const getDetectionList = (params: any) => {
  return request.get({ url: 'trace/entrust-contract-detection-detail/page', params })
}

/** 【任务管理】删除 */
export const deletTaskProject = (id: number) => {
  return request.delete({ url: 'trace/entrust-contract-detection-detail/delete?id=' + id })
}