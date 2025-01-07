import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【客户管理】【客户配置】新增员工 */
export const createCustom = (data: any) => {
  return request.post({ url: 'custom/create', data })
}

/** 【客户管理】【客户配置】更新员工 */
export const updateCustom = (data: any) => {
  return request.put({ url: 'custom/update', data })
}

/** 【客户管理】【客户配置】分页 */
export const getCustomList = (params: any) => {
  return request.get({ url: 'custom/list', params })
}

/** 【客户管理】【客户配置】获得客户导入模板 */
export const getCustomImportTemplate = (params: any = {}) => {
  return request.download({ url: 'custom/getImportTemplate', params })
}

/** 【客户管理】【客户配置】删除客户 */
export const deleteCustom = (id: number) => {
  return request.delete({ url: 'custom/delete?id=' + id })
}