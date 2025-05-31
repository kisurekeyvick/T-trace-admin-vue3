import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【合同评审】分页 */
export const getContractReviewList = (params: any) => {
  return request.get({ url: 'trace/contract/review/page', params,  })
}

/** 【合同评审】合同详情 */
export const getContractReviewDetail = (params: any) => {
  return request.get({ url: 'trace/contract/review/get', params,  })
}

/** 【合同评审】新增合同 */
export const createContractReview = (data: any) => {
  return request.post({ url: 'trace/contract/review/create', data,  })
}

/** 【合同评审】更新合同 */
export const updateContractReview = (data: any) => {
  return request.put({ url: 'trace/contract/review/update', data,  })
}

/** 【合同评审】删除合同 */
export const deleteContractReview = (id: number) => {
  return request.delete({ url: 'trace/contract/review/delete?id=' + id,  })
}

/** 【合同评审】提交合同，并发起审批 */
export const submitContractReview = (data: any) => {
  return request.put({ url: `trace/contract/review/submit?id=${data.id}`, data,  })
}

/** 【合同评审】导出 */
export const getContractReviewFile = (params: any = {}) => {
  return request.download({ url: `/trace/contract/review/download`, params })
}

/** 【合同评审】更新评审结论 */
export const updateContractReviewOpinion = (
  type: 'labOpinion' | 'marketOpinion' | 'fieldOpinion' | 'compositeOpinion' | 'reviewConclusion', 
  data: any = {}) => {
  return request.put({ url: `trace/contract/review/update/${type}`, data})
}