import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【报价管理】【报价单配置】新增 */
export const createQuotePriceConfig = (data: any) => {
  return request.post({ url: 'trace/business/config/create', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单配置】更新 */
export const updateQuotePriceConfig = (data: any) => {
  return request.put({ url: 'trace/business/config/update', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【报价管理】【报价单配置】详情 */
export const getQuotePriceDetail = (params: any = {}) => {
  return request.get({ url: 'trace/business/config/get', params, useBaseUrl: useDEVBaseUrl() })
}

