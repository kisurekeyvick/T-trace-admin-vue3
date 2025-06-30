import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【供应商管理】【供应商配置】新增 */
export const createProvider = (data: any) => {
  return request.post({ url: 'trace/supplier/create', data })
}

/** 【供应商管理】【供应商配置】更新 */
export const updateProvider = (data: any) => {
  return request.put({ url: 'trace/supplier/update', data })
}

/** 【供应商管理】【供应商配置】分页 */
export const getProviderList = (params: any) => {
  return request.get({ url: 'trace/supplier/page', params })
}

/** 【供应商管理】【供应商配置】获得供应商导入模板 */
export const getProviderImportTemplate = (params: any = {}) => {
  return request.download({ url: 'trace/supplier/getImportTemplate', params })
}

/** 【供应商管理】【供应商配置】供应商详情 */
export const getProviderDetail = (params: any) => {
  return request.get({ url: 'trace/supplier/get', params })
}

/** 【供应商管理】【供应商配置】删除供应商 */
export const deleteProvider = (id: number) => {
  return request.delete({ url: 'trace/supplier/delete?id=' + id })
}

/** 【供应商管理】【供应商配置】导出 */
export const exportProvider = (params) => {
  return request.download({ url: `/trace/supplier/export-excel`, params })
}