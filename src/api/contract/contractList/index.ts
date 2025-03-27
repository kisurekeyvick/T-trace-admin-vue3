import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【合同管理】分页 */
export const getContractList = (params: any) => {
  return request.get({ url: 'trace/contract/page', params, useBaseUrl: useDEVBaseUrl() })
}

/** 【合同管理】合同详情 */
export const getContractDetail = (params: any) => {
  return request.get({ url: 'trace/contract/get', params, useBaseUrl: useDEVBaseUrl() })
}

/** 【合同管理】新增合同 */
export const createContract = (data: any) => {
  return request.post({ url: 'trace/contract/create', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【合同管理】更新合同 */
export const updateContract = (data: any) => {
  return request.put({ url: 'trace/contract/update', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【合同管理】删除合同 */
export const deleteContract = (id: number) => {
  return request.delete({ url: 'trace/contract/delete?id=' + id, useBaseUrl: useDEVBaseUrl() })
}

/** 【合同管理】提交合同，并发起审批 */
export const submitContract = (data: any) => {
  return request.put({ url: `trace/contract/submit?id=${data.id}`, data, useBaseUrl: useDEVBaseUrl() })
}

/** TODO: 【合同管理】下载合同 ----暂时不需要  */
export const exportContract = (data: any) => {
  return request.download({ url: 'trace/contract/export', data, useBaseUrl: useDEVBaseUrl() })
}
