import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【采样管理】【采样配置】新增表单 */
export const createSampleTemplate = (data: any) => {
  return request.post({ url: 'sampleTemplate/create', data })
}

/** 【采样管理】【采样配置】更新表单 */
export const updateSampleTemplate = (data: any) => {
  return request.put({ url: 'sampleTemplate/update', data })
}

/** 【采样管理】【采样配置】分页 */
export const getSampleTemplateList = (params: any) => {
  return request.get({ url: 'sampleTemplate/list', params })
}

/** 【采样管理】【采样配置】删除采样 */
export const deleteSampleTemplate = (id: number) => {
  return request.delete({ url: 'sampleTemplate/delete?id=' + id })
}