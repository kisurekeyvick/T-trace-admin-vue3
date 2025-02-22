import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【报价管理】【因子套餐配置】新增因子套餐 */
export const createMall = (data: any) => {
  return request.post({ url: 'trace/mall/create', data })
}

/** 【报价管理】【因子套餐配置】更新因子套餐 */
export const updateMall = (data: any) => {
  return request.put({ url: 'trace/mall/update', data })
}

/** 【报价管理】【因子套餐配置】分页 */
export const getMallList = (params: any) => {
  return request.get({ url: 'trace/mall/page', params })
}

/** 【报价管理】【因子套餐配置】删除仪器 */
export const deleteMall = (id: number) => {
  return request.delete({ url: 'trace/mall/delete?id=' + id })
}
