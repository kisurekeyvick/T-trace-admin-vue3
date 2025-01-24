import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【任务管理】新增发起任务 */
export const createTaskProject = (data: any) => {
  return request.post({ url: 'trace/task-project/create', data })
}

/** 【任务管理】更新发起任务 */
export const updateTaskProject = (data: any) => {
  return request.put({ url: 'trace/task-project/update', data })
}

/** 【任务管理】分页 */
export const getTaskProjectList = (params: any) => {
  return request.get({ url: 'trace/task-project/page', params })
}

/** 【任务管理】删除 */
export const deletTaskProject = (id: number) => {
  return request.delete({ url: 'trace/task-project/delete?id=' + id })
}