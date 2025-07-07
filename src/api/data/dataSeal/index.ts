import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【印章管理】新增 */
export const createDataSeal = (data: any) => {
  return request.post({ url: 'trace/data-seal/create', data })
}

/** 【数据管理】【印章管理】更新 */
export const updateDataSeal = (data: any) => {
  return request.put({ url: 'trace/data-seal/update', data })
}

/** 【数据管理】【印章管理】分页 */
export const getDataSealList = (params: any) => {
  return request.get({ url: 'trace/data-seal/page', params })
}

/** 【数据管理】【印章管理】删除 */
export const deleteDataSeal = (id: number) => {
  return request.delete({ url: 'trace/data-seal/delete?id=' + id })
}
