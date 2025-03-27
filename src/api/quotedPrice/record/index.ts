import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【报价管理】【报价单】分页 */
export const getQuotePriceRecordList = (params: any) => {
  return request.get({ url: 'trace/business/page', params, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】详情 */
export const getQuotePriceDetail = (params: any) => {
  return request.get({ url: 'trace/business/get', params, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】删除 */
export const deleteQuotePriceRecord = (id: number) => {
  return request.delete({ url: 'trace/business/delete?id=' + id, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】新增 */
export const createQuotePrice = (data: any) => {
  return request.post({ url: 'trace/business/create', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】发起审批 */
export const submitQuotePrice = (data: any) => {
  return request.put({ url: `trace/business/submit?id=${data.id}`, data, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】更新 */
export const updateQuotePrice = (data: any) => {
  return request.put({ url: 'trace/business/update', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】状态更新 */
export const updateQuotePriceStatus = (data: any) => {
  return request.put({ url: 'trace/business/update-status', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单】导出 */
export const exportQuotePrice = (data: any) => {
  return request.download({ url: 'trace/business/export-excel', data, useBaseUrl: useDEVBaseUrl() })
}