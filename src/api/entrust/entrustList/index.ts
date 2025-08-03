import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【委托单管理】【委托单】新增委托单 */
export const createEntrust = (data: any) => {
  return request.post({ url: 'trace/entrust-contract/create', data })
}

/** 【委托单管理】【委托单】更新委托单 */
export const updateEntrust = (data: any) => {
  return request.put({ url: 'trace/entrust-contract/update', data })
}

/** 【委托单管理】【委托单】分页 */
export const getEntrustList = (params: any) => {
  return request.get({ url: 'trace/entrust-contract/page', params })
}

/** 【委托单管理】【委托单】详情V1 */
export const getEntrustDetail = (params: any) => {
  return request.get({ url: 'trace/entrust-contract/get', params })
}

/** 【委托单管理】【委托单】详情V2 */
export const getEntrustDetailV2 = (params: any) => {
  return request.get({ url: 'trace/entrust-contract/detail', params })
}

/** 【委托单管理】【委托单】删除客户 */
export const deletEntrust = (id: number) => {
  return request.delete({ url: 'trace/entrust-contract/delete?id=' + id })
}

/** 【委托单管理】发起审批 */
export const submitEntrust = (data: any) => {
  return request.put({ url: `trace/entrust-contract/submit?id=${data.id}`, data,  })
}

/** 【委托单管理】下载委托单（Word） */
export const exportEntrust = (params: any) => {
  return request.download({ url: 'trace/entrust-contract/export-doc', params })
}

/** 【委托单管理】下载委托单（PDF） */
export const exportEntrustPDF = (params: any) => {
  return request.download({ url: 'trace/entrust-contract/export-pdf', params })
}
