import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【采购管理】分页 */
export const getPurchaseList = (params: any) => {
  return request.get({ url: 'trace/purchase/page', params,  })
}

/** 【采购管理】合同详情 */
export const getPurchaseDetail = (params: any) => {
  return request.get({ url: 'trace/purchase/get', params,  })
}

/** 【采购管理】新增合同 */
export const createPurchase = (data: any) => {
  return request.post({ url: 'trace/purchase/create', data,  })
}

/** 【采购管理】更新合同 */
export const updatePurchase = (data: any) => {
  return request.put({ url: 'trace/purchase/update', data,  })
}

/** 【采购管理】删除合同 */
export const deletePurchase = (id: number) => {
  return request.delete({ url: 'trace/purchase/delete?id=' + id,  })
}

/** 【采购管理】提交合同，并发起审批 */
export const submitPurchase = (data: any) => {
  return request.put({ url: `trace/purchase/submit?id=${data.id}`, data,  })
}

/** TODO: 【采购管理】下载合同 ----暂时不需要  */
export const exportPurchase = (data: any) => {
  return request.download({ url: 'trace/purchase/export', data,  })
}
