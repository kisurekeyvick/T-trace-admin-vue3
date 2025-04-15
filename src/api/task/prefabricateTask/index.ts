import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【任务管理】【委托单】新增委托单 */
export const createTaskTemplate = (data: any) => {
  return request.post({ url: 'trace/entrust-contract/create', data })
}

/** 【任务管理】【委托单】更新委托单 */
export const updateTaskTemplate = (data: any) => {
  return request.put({ url: 'trace/entrust-contract/update', data })
}

/** 【任务管理】【委托单】分页 */
export const getTaskTemplateList = (params: any) => {
  return request.get({ url: 'trace/entrust-contract/page', params })
}

/** 【任务管理】【委托单】分页 */
export const getTaskDetail = (params: any) => {
  return request.get({ url: 'trace/entrust-contract/get', params })
}

/** 【任务管理】【委托单】删除客户 */
export const deletTaskTemplate = (id: number) => {
  return request.delete({ url: 'trace/entrust-contract/delete?id=' + id })
}