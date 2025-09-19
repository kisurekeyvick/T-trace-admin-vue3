import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【采购管理】分页 */
export const getPurchaseList = (params: any) => {
  return request.get({ url: 'trace/purchase-sale-contract/page', params,  })
}

/** 【采购管理】合同详情 */
export const getPurchaseDetail = (params: any) => {
  return request.get({ url: 'trace/purchase-sale-contract/get', params,  })
}

/** 【采购管理】新增合同 */
export const createPurchase = (data: any) => {
  return request.post({ url: 'trace/purchase-sale-contract/create', data,  })
}

/** 【采购管理】更新合同 */
export const updatePurchase = (data: any) => {
  return request.put({ url: 'trace/purchase-sale-contract/update', data,  })
}

/** 【采购管理】删除合同 */
export const deletePurchase = (id: number) => {
  return request.delete({ url: 'trace/purchase-sale-contract/delete?id=' + id,  })
}

/** 【采购管理】提交合同，并发起审批 */
export const submitPurchase = (data: any) => {
  return request.put({ url: `trace/purchase-sale-contract/submit?id=${data.id}`, data,  })
}

/** 【采购管理】下载合同列表 */
export const exportPurchaseList = (params: any) => {
  return request.download({ url: 'trace/purchase-sale-contract/export-excel', params })
}

export const getImportTemplate = (params: any = {}) => {
  return request.download({ url: `/trace/purchase-sale-contract/getImportTemplate`, params })
}