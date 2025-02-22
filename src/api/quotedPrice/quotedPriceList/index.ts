import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器管理】【采样仪器配置】新增采样仪器 */
export const createSampler = (data: any) => {
  return request.post({ url: 'trace/instrument/create', data })
}

/** 【仪器管理】【采样仪器配置】更新采样仪器 */
export const updateSampler = (data: any) => {
  return request.put({ url: 'trace/instrument/update', data })
}

/** 【仪器管理】【采样仪器配置】分页 */
export const getSamplerList = (params: any) => {
  return request.get({ url: 'trace/instrument/page', params })
}

/** 【仪器管理】【采样仪器配置】删除仪器 */
export const deleteSampler = (id: number) => {
  return request.delete({ url: 'trace/instrument/delete?id=' + id })
}

/** 【仪器管理】【采样仪器配置】获得仪器导入模板 */
export const getSamplerImportTemplate = (params: any = {}) => {
  return request.download({ url: 'trace/instrument/getImportTemplate', params })
}
