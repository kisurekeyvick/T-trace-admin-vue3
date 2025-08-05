import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【采样模版管理】新增 */
export const createSampleTemplate = (data: any) => {
  return request.post({ url: 'trace/sample-template/create', data })
}

/** 【数据管理】【采样模版管理】更新 */
export const updateSampleTemplate = (data: any) => {
  return request.put({ url: 'trace/sample-template/update', data })
}

/** 【数据管理】【采样模版管理】分页 */
export const getSampleTemplateList = (params: any) => {
  return request.get({ url: 'trace/sample-template/page', params })
}

/** 【数据管理】【采样模版管理】删除 */
export const deleteSampleTemplate = (id: number) => {
  return request.delete({ url: 'trace/sample-template/delete?id=' + id })
}

/** 【数据管理】【采样模版管理】导出 */
export const exportSampleTemplate = (data: any) => {
  return request.download({ url: 'trace/sample-template/export-excel', data })
}
