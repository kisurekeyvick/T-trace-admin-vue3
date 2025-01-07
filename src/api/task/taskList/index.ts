import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【客户管理】【客户配置】新增员工 */
export const createTask = (data: any) => {
  return request.post({ url: 'task/create', data })
}

/** 【客户管理】【客户配置】更新员工 */
export const updateTask = (data: any) => {
  return request.put({ url: 'task/update', data })
}

/** 【客户管理】【客户配置】分页 */
export const getTaskList = (params: any) => {
  return request.get({ url: 'task/list', params })
}

/** 【客户管理】【客户配置】删除客户 */
export const deletTask = (id: number) => {
  return request.delete({ url: 'task/delete?id=' + id })
}