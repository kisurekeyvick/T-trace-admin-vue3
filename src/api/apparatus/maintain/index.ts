import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器保养记录】新增 */
export const createMaintain = (data: any) => {
  return request.post({ url: 'trace/instrument-maintain-record/create', data })
}

/** 【仪器保养记录】更新 */
export const updateMaintain = (data: any) => {
  return request.put({ url: 'trace/instrument-maintain-record/update', data })
}

/** 【仪器保养记录】分页 */
export const getMaintainList = (params: any) => {
  return request.get({ url: 'trace/instrument-maintain-record/page', params })
}

/** 【仪器保养记录】删除 */
export const deleteMaintain = (id: number) => {
  return request.delete({ url: 'trace/instrument-maintain-record/delete?id=' + id })
}

/** 【仪器保养记录】导出 */
export const exportMaintain = (params: any) => {
  return request.download({ url: 'trace/instrument-maintain-record/export-excel', params })
}
