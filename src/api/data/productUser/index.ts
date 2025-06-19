import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【产品和用户关联分页】新增 */
export const createProductUserFactor = (data: any) => {
  return request.post({ url: 'trace/product-user/batch-create', data })
}

/** 【数据管理】【产品和用户关联分页】分页 */
export const getProductUserFactorList = (params: any) => {
  return request.get({ url: 'trace/product-user/page', params })
}

/** 【数据管理】【产品和用户关联分页】删除 */
export const deleteProductUserFactor = (id: number) => {
  return request.delete({ url: 'trace/product-user/delete?id=' + id })
}

/** 【数据管理】【产品和用户关联分页】导出 */
export const exportProductUserFactor = (params) => {
  return request.download({ url: `/trace/product-user/export-excel`, params })
}
