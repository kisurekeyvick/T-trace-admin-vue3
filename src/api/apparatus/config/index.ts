import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器管理】【仪器配置】新增采样仪器 */
export const createApparatus = (data: any) => {
  return request.post({ url: 'trace/instrument/create', data })
}

/** 【仪器管理】【仪器配置】更新采样仪器 */
export const updateApparatus = (data: any) => {
  return request.put({ url: 'trace/instrument/update', data })
}

/** 【仪器管理】【仪器配置】分页 */
export const getApparatusList = (params: any) => {
  return request.get({ url: 'trace/instrument/page', params })
}

/** 【仪器管理】【仪器配置】删除仪器 */
export const deleteApparatus = (id: number) => {
  return request.delete({ url: 'trace/instrument/delete?id=' + id })
}