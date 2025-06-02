import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【采购管理起草】分页 */
export const getPurchaseQCList = (params: any) => {
  return request.get({ url: 'trace/purchase-sale-draft/page', params,  })
}

/** 【采购管理起草】合同详情 */
export const getPurchaseQCDetail = (params: any) => {
  return request.get({ url: 'trace/purchase-sale-draft/get', params,  })
}

/** 【采购管理起草】新增合同 */
export const createPurchaseQC = (data: any) => {
  return request.post({ url: 'trace/purchase-sale-draft/create', data,  })
}

/** 【采购管理起草】更新合同 */
export const updatePurchaseQC = (data: any) => {
  return request.put({ url: 'trace/purchase-sale-draft/update', data,  })
}

/** 【采购管理起草】删除合同 */
export const deletePurchaseQC = (id: number) => {
  return request.delete({ url: 'trace/purchase-sale-draft/delete?id=' + id,  })
}

/** 【采购管理起草】下载  */
export const exportPurchaseQC = (params: any) => {
  return request.download({ url: 'trace/purchase-sale-draft/export-doc', params,  })
}
