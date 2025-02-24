import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【报价管理】【采样仪器配置】分页 */
export const getQuotePriceRecordList = (params: any) => {
  return request.get({ url: 'trace/quotePrice/page', params })
}

/** 【报价管理】【采样仪器配置】删除仪器 */
export const deleteQuotePriceRecord = (id: number) => {
  return request.delete({ url: 'trace/quotePrice/delete?id=' + id })
}
