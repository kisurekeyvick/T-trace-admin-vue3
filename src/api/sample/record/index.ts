import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【采样管理】【采样记录】分页 */
export const getSampleList = (params: any) => {
  return request.get({ url: 'sample/list', params })
}

/** 【采样管理】【采样记录】删除 */
export const deleteSample = (id: number) => {
  return request.delete({ url: 'sample/delete?id=' + id })
}