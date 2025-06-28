import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【采购管理起草】分页 */
export const getEvaluationList = (params: any) => {
  return request.get({ url: 'trace/evaluation/page', params,  })
}

/** 【采购管理起草】合同详情 */
export const getEvaluationDetail = (params: any) => {
  return request.get({ url: 'trace/evaluation/get', params,  })
}

/** 【采购管理起草】新增合同 */
export const createEvaluation = (data: any) => {
  return request.post({ url: 'trace/evaluation/create', data,  })
}

/** 【采购管理起草】更新合同 */
export const updateEvaluation = (data: any) => {
  return request.put({ url: 'trace/evaluation/update', data,  })
}

/** 【采购管理起草】删除合同 */
export const deleteEvaluation = (id: number) => {
  return request.delete({ url: 'trace/evaluation/delete?id=' + id,  })
}

/** 【采购管理起草】下载  */
export const exportEvaluation = (params: any) => {
  return request.download({ url: 'trace/evaluation/export-excel', params,  })
}
