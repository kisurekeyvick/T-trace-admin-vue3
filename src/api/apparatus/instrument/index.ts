import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器设备】新增 */
export const createInstrument = (data: any) => {
  return request.post({ url: 'trace/instrument/create', data })
}

/** 【仪器设备】更新 */
export const updateInstrument = (data: any) => {
  return request.put({ url: 'trace/instrument/update', data })
}

/** 【仪器设备】分页 */
export const getInstrumentList = (params: any) => {
  return request.get({ url: 'trace/instrument/page', params })
}

/** 【仪器设备】删除 */
export const deleteInstrument = (id: number) => {
  return request.delete({ url: 'trace/instrument/delete?id=' + id })
}

/** 【仪器设备】导出 */
export const exportInstrument = (params: any) => {
  return request.download({ url: 'trace/instrument/export-excel', params })
}

/** 【仪器设备】获取仪器详情 */
export const getInstrument = (params: any) => {
  return request.get({ url: 'trace/instrument/get', params })
}