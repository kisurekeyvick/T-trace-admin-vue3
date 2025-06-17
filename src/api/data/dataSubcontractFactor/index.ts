import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【分包因子】新增因子 */
export const createSubcontractFactor = (data: any) => {
  return request.post({ url: 'trace/subcontract-factor/create', data })
}

/** 【数据管理】【分包因子】更新因子 */
export const updateSubcontractFactor = (data: any) => {
  return request.put({ url: 'trace/subcontract-factor/update', data })
}

/** 【数据管理】【分包因子】分页 */
export const getSubcontractFactorList = (params: any) => {
  return request.get({ url: 'trace/subcontract-factor/page', params })
}

/** 【数据管理】【分包因子】详情 */
export const getSubcontractFactor = (id: number) => {
  return request.get({ url: `trace/subcontract-factor/get?id=` + id})
}

/** 【数据管理】【分包因子】删除客户 */
export const deleteSubcontractFactor = (id: number) => {
  return request.delete({ url: 'trace/subcontract-factor/delete?id=' + id })
}

/** 【数据管理】【分包因子】导出 */
export const exportSubcontractFactor = (params) => {
  return request.download({ url: `/trace/subcontract-factor/export-excel`, params })
}

