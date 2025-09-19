import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器维修记录】新增 */
export const createRepair = (data: any) => {
  return request.post({ url: 'trace/instrument-maintenance-record/create', data })
}

/** 【仪器维修记录】更新 */
export const updateRepair = (data: any) => {
  return request.put({ url: 'trace/instrument-maintenance-record/update', data })
}

/** 【仪器维修记录】分页 */
export const getRepairList = (params: any) => {
  return request.get({ url: 'trace/instrument-maintenance-record/page', params })
}

/** 【仪器维修记录】删除 */
export const deleteRepair = (id: number) => {
  return request.delete({ url: 'trace/instrument-maintenance-record/delete?id=' + id })
}

/** 【仪器维修记录】导出 */
export const exportRepair = (params: any) => {
  return request.download({ url: 'trace/instrument-maintenance-record/export-excel', params })
}
