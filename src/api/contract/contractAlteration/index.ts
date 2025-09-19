import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【合同变更】分页 */
export const getContractHostoryList = (params: any) => {
  return request.get({ url: 'trace/contract-history/page', params,  })
}

/** 【合同变更】详情 */
export const getContractHostoryDetail = (params: any) => {
  return request.get({ url: 'trace/contract-history/get', params,  })
}

/** 【合同变更】新增 */
export const createContractHostory = (data: any) => {
  return request.post({ url: 'trace/contract-history/create', data,  })
}

/** 【合同变更】下载合同  */
export const exportContractHostoryList = (params: any) => {
  return request.download({ url: 'trace/contract-history/export-excel', params })
}