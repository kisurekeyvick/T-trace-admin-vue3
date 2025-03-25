import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【仪器类型】新增 */
export const createClassify = (data: any) => {
  return request.post({ url: 'trace/Classify/create', data })
}

/** 【仪器类型】更新 */
export const updateClassify = (data: any) => {
  return request.put({ url: 'trace/Classify/update', data })
}

/** 【仪器类型】分页 */
export const getClassifyList = (params: any) => {
  return request.get({ url: 'trace/Classify/page', params })
}

/** 【仪器类型】删除 */
export const deleteClassify = (id: number) => {
  return request.delete({ url: 'trace/Classify/delete?id=' + id })
}

