import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器管理】【仪器配置】新增员工 */
export const createApparatus = (data: any) => {
  return request.post({ url: 'apparatus/create', data })
}

/** 【仪器管理】【仪器配置】更新员工 */
export const updateApparatus = (data: any) => {
  return request.put({ url: 'apparatus/update', data })
}

/** 【仪器管理】【仪器配置】分页 */
export const getApparatusList = (params: any) => {
  return request.get({ url: 'apparatus/list', params })
}

/** 【仪器管理】【仪器配置】获得仪器导入模板 */
export const getApparatusImportTemplate = (params: any = {}) => {
  return request.download({ url: 'apparatus/getImportTemplate', params })
}

/** 【仪器管理】【仪器配置】删除仪器 */
export const deleteApparatus = (id: number) => {
  return request.delete({ url: 'apparatus/delete?id=' + id })
}