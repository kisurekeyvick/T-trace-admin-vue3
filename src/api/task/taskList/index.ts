import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【客户管理】【客户配置】新增员工 */
export const createTaskTemplate = (data: any) => {
  return request.post({ url: 'trace/task-template/create', data })
}

/** 【客户管理】【客户配置】更新员工 */
export const updateTaskTemplate = (data: any) => {
  return request.put({ url: 'trace/task-template/update', data })
}

/** 【客户管理】【客户配置】分页 */
export const getTaskTemplateList = (params: any) => {
  return request.get({ url: 'trace/task-template/page', params })
}

/** 【客户管理】【客户配置】删除客户 */
export const deletTaskTemplate = (id: number) => {
  return request.delete({ url: 'trace/task-template/delete?id=' + id })
}