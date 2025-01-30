import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【任务管理】【发起任务】新增发起任务 */
export const createTaskProject = (data: any) => {
  return request.post({ url: 'trace/task-project/create', data })
}

/** 【任务管理】【发起任务】更新发起任务 */
export const updateTaskProject = (data: any) => {
  return request.put({ url: 'trace/task-project/update', data })
}

/** 【任务管理】【发起任务】获取任务详情 */
export const getTaskProjectInfo = (params: any) => {
  return request.get({ url: 'trace/task-project/get', params })
}
