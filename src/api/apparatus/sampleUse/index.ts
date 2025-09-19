import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【采样仪使用记录】新增 */
export const createInstrumentUse = (data: any) => {
  return request.post({ url: 'trace/instrument-use-record/create', data })
}

/** 【采样仪使用记录】更新 */
export const updateInstrumentUse = (data: any) => {
  return request.put({ url: 'trace/instrument-use-record/update', data })
}

/** 【采样仪使用记录】分页 */
export const getInstrumentUseList = (params: any) => {
  return request.get({ url: 'trace/instrument-use-record/page', params })
}

/** 【采样仪使用记录】删除 */
export const deleteInstrumentUse = (id: number) => {
  return request.delete({ url: 'trace/instrument-use-record/delete?id=' + id })
}

/** 【采样仪使用记录】导出 */
export const exportInstrumentUse = (params: any) => {
  return request.download({ url: 'trace/instrument-use-record/export-excel', params })
}
