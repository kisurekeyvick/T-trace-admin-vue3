import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【采样模版管理】新增 */
export const createSampleTemplate = (data: any) => {
  return request.post({ url: 'trace/sampling-template-meta/create', data })
}

/** 【数据管理】【采样模版管理】更新 */
export const updateSampleTemplate = (data: any) => {
  return request.put({ url: 'trace/sampling-template-meta/update', data })
}

/** 【数据管理】【采样模版管理】分页 */
export const getSampleTemplateList = (params: any) => {
  return request.get({ url: 'trace/sampling-template-meta/page', params })
}

/** 【数据管理】【采样模版管理】详情 */
export const getSampleTemplateDetail = (params: any) => {
  return request.get({ url: 'trace/sampling-template-meta/get', params })
}

/** 【数据管理】【采样模版管理】删除 */
export const deleteSampleTemplate = (id: number) => {
  return request.delete({ url: 'trace/sampling-template-meta/delete?id=' + id })
}

/** 【数据管理】【采样模版管理】导出 */
export const exportSampleTemplate = (data: any) => {
  return request.download({ url: 'trace/sampling-template-meta/export-excel', data })
}

/** 【数据管理】【采样模版管理】样品类型查询出对应的模版 */
export const getSampleTempateBySampleTypeID = (params: any) => {
  return request.get({ url: 'trace/sampling-template-meta/query/global', params })
}
