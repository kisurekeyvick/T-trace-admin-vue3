import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【检测采样】【采样方案】【采样单】新增 */
export const createSampleOrder = (data: any) => {
  return request.post({ url: 'trace/sampling-order/create', data })
}

/** 【检测采样】【采样方案】【采样单】更新 */
export const updateSampleOrder = (data: any) => {
  return request.put({ url: 'trace/sampling-order/update', data })
}

/** 【检测采样】【采样方案】【采样单汇总】分页 */
export const getSampleOrderSummaryList = (params: any) => {
  return request.get({ url: 'trace/sampling-order/page', params })
}

/** 【检测采样】【采样方案】【采样单汇总】删除/汇总 */
export const deleteSampleOrderSummaryItem = (params: any) => {
  return request.delete({ url: 'trace/sampling-order/delete', params })
}

/** 【检测采样】【采样方案】【采样单汇总】释放采样单数据 */
export const deleteSampleTempDataBySummaryItem = (params: any) => {
  return request.delete({ url: 'trace/sampling-template-data/delete', params })
}

/** 【检测采样】【采样方案】【采样单汇总】释放采样单样品数据 */
export const deleteSampleDataBySummaryItem = (params: any) => {
  return request.delete({ url: 'trace/sampling-data/delete', params })
}

/** 【检测采样】【采样方案】【采样单】详情 */
export const getSampleOrderDetail = (params: any) => {
  return request.get({ url: 'trace/sampling-order/get', params })
}

/** 【检测采样】【采样方案】【采样单】【采样模版】详情数据获取 */
export const getSampleTemplateData = (params: any) => {
  return request.get({ url: 'trace/sampling-template-data/get', params })
}

/** 【检测采样】【采样方案】【采样单】【模版模版】更新数据 */
export const updateSampleTemplateData = (data: any) => {
  return request.put({ url: 'trace/sampling-template-data/update', data })
}

/** 【检测采样】【采样方案】【采样单】批量采样备注 */
export const sampleOrderRemark = (data: any) => {
  return request.put({ url: 'trace/sampling-order/remark', data })
}

/** 【检测采样】【采样方案】【采样单】删除 */
export const deleteSampleOrder = (id: number) => {
  return request.delete({ url: 'trace/sampling-order/delete?id=' + id })
}
