import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【检测采样】【采样方案】【采样单汇总】新增 */
export const createSampleOrder = (data: any) => {
  return request.post({ url: 'trace/sampling-order/create', data })
}

/** 【检测采样】【采样方案】【采样单汇总】更新 */
export const updateSampleOrder = (data: any) => {
  return request.put({ url: 'trace/sampling-order/update', data })
}

/** 【检测采样】【采样方案】【采样单汇总】分页 */
export const getSampleOrderList = (params: any) => {
  return request.get({ url: 'trace/sampling-order/page', params })
}

/** 【检测采样】【采样方案】【采样单汇总】详情 */
export const getSampleOrderDetail = (params: any) => {
  return request.get({ url: 'trace/sampling-order/get', params })
}

/** 【检测采样】【采样方案】【采样单汇总】删除 */
export const deleteSampleOrder = (id: number) => {
  return request.delete({ url: 'trace/sampling-order/delete?id=' + id })
}
