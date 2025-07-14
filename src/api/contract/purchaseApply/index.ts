import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【用印申请】分页 */
export const getPurchaseApplicationPage = (params: any) => {
  return request.get({ url: 'trace/purchase-application/page', params,  })
}

/** 【用印申请】详情 */
export const getPurchaseApplication = (id: string) => {
  return request.get({ url: `trace/purchase-application/get?id=` + id })
}

/** 【用印申请】新增 */
export const createPurchaseApplication = (data: any) => {
  return request.post({ url: 'trace/purchase-application/create', data,  })
}

/** 【用印申请】更新 */
export const updatePurchaseApplication = (data: any) => {
  return request.put({ url: 'trace/purchase-application/update', data,  })
}

/** 【用印申请】发起流程 */
export const submitPurchaseApplication = (id: number) => {
  return request.post({ url: 'trace/purchase-application/submit?id=' + id,  })
}

/** 【用印申请】删除 */
export const deletePurchaseApplication = (id: number) => {
  return request.delete({ url: 'trace/purchase-application/delete?id=' + id,  })
}

/** 【用印申请】下载  */
export const exportPurchaseApplication = (params: any) => {
  return request.download({ url: 'trace/purchase-application/export-excel', params,  })
}
