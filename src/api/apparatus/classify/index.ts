import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器类型】新增 */
export const createClassify = (data: any) => {
  return request.post({ url: 'trace/instrument-type/create', data })
}

/** 【仪器类型】更新 */
export const updateClassify = (data: any) => {
  return request.put({ url: 'trace/instrument-type/update', data })
}

/** 【仪器类型】分页 */
export const getClassifyList = (params: any) => {
  return request.get({ url: 'trace/instrument-type/page', params })
}

/** 【仪器类型】删除 */
export const deleteClassify = (id: number) => {
  return request.delete({ url: 'trace/instrument-type/delete?id=' + id })
}

/** 【仪器类型】分页 */
export const getClassifyDetail = (params: any) => {
  return request.get({ url: 'trace/instrument-type/get', params })
}
