import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【报价管理】【因子套餐配置】新增因子套餐 */
export const createFactor = (data: any) => {
  return request.post({ url: 'trace/factor/create', data })
}

/** 【报价管理】【因子套餐配置】更新因子套餐 */
export const updateFactor = (data: any) => {
  return request.put({ url: 'trace/factor/update', data })
}

/** 【报价管理】【因子套餐配置】分页 */
export const getFactorList = (params: any) => {
  return request.get({ url: 'trace/factor/page', params })
}

/** 【报价管理】【因子套餐配置】删除仪器 */
export const deleteFactor = (id: number) => {
  return request.delete({ url: 'trace/factor/delete?id=' + id })
}
