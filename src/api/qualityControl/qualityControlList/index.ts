import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【质控管理】新增质控 */
// export const createQualityControl = (data: any) => {
//   return request.post({ url: 'trace/quality-control/create', data })
// }

/** 【质控管理】批量新增质控 */
export const batchCreateQualityControl = (data: any) => {
  return request.post({ url: 'trace/entrust-contract-detection-detail/quality-control/create-batch', data })
}

/** 【质控管理】更新质控 */
export const updateQualityControl = (data: any) => {
  return request.put({ url: 'trace/entrust-contract-detection-detail/quality-control/update', data })
}

/** 【质控管理】分页 */
export const getQualityControlList = (params: any) => {
  return request.get({ url: 'trace/quality-control/page', params })
}

/** 【质控管理】分页 */
export const getQualityControlDetail = (params: any) => {
  return request.get({ url: 'trace/quality-control/get', params })
}

/** 【质控管理】删除 */
export const deletQualityControl = (id: number) => {
  return request.delete({ url: 'trace/quality-control/delete?id=' + id })
}

/** 【质控管理】批量删除 */
export const batchDeleteQualityControl = (idList: number[]) => {
  return request.delete({ url: 'trace/quality-control/delete?id=' + idList })
}
