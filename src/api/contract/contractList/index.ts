import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【合同管理】分页 */
export const getContractList = (params: any) => {
  return request.get({ url: 'trace/contract/page', params,  })
}

/** 【合同管理】合同详情 */
export const getContractDetail = (params: any) => {
  return request.get({ url: 'trace/contract/get', params,  })
}

/** 【合同管理】根据合同编号获得合同详情 */
export const getContractDetailByNo = (params: any) => {
  return request.get({ url: 'trace/contract/getByNo', params,  })
}

/** 【合同管理】新增合同 */
export const createContract = (data: any) => {
  return request.post({ url: 'trace/contract/create', data,  })
}

/** 【合同管理】更新合同 */
export const updateContract = (data: any) => {
  return request.put({ url: 'trace/contract/update', data,  })
}

/** 【合同管理】删除合同 */
export const deleteContract = (id: number) => {
  return request.delete({ url: 'trace/contract/delete?id=' + id,  })
}

/** 【合同管理】提交合同，并发起审批 */
export const submitContract = (data: any) => {
  return request.put({ url: `trace/contract/submit?id=${data.id}`, data,  })
}

/** 【合同管理】下载合同  */
export const exportContract = (params: any) => {
  return request.download({ url: 'trace/contract/export-doc', params,  })
}

/** 【合同管理】下载合同  */
export const exportContractPDF = (params: any) => {
  return request.download({ url: 'trace/contract/export-pdf', params,  })
}

/** 【合同管理】下载合同  */
export const exportContractList = (params: any) => {
  return request.download({ url: 'trace/contract/export-excel', params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/contract/getImportTemplate`, params })
}