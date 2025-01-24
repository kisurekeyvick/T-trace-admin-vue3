import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器管理】【校准仪器配置】新增采样仪器 */
export const createCalibrator = (data: any) => {
  return request.post({ url: 'trace/instrument/create', data })
}

/** 【仪器管理】【校准仪器配置】更新采样仪器 */
export const updateCalibrator = (data: any) => {
  return request.put({ url: 'trace/instrument/update', data })
}

/** 【仪器管理】【校准仪器配置】分页 */
export const getCalibratorList = (params: any) => {
  return request.get({ url: 'trace/instrument/page', params })
}

/** 【仪器管理】【校准仪器配置】删除仪器 */
export const deleteCalibrator = (id: number) => {
  return request.delete({ url: 'trace/instrument/delete?id=' + id })
}

/** 【仪器管理】【校准仪器配置】获得仪器导入模板 */
export const getCalibratorImportTemplate = (params: any = {}) => {
  return request.download({ url: 'trace/instrument/getImportTemplate', params })
}
