import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【验收评价】分页 */
export const getEvaluationList = (params: any) => {
  return request.get({ url: 'trace/evaluation/page', params,  })
}

/** 【验收评价】详情 */
export const getEvaluationDetail = (params: any) => {
  return request.get({ url: 'trace/evaluation/get', params,  })
}

/** 【验收评价】新增 */
export const createEvaluation = (data: any) => {
  return request.post({ url: 'trace/evaluation/create', data,  })
}

/** 【验收评价】更新 */
export const updateEvaluation = (data: any) => {
  return request.put({ url: 'trace/evaluation/update', data,  })
}

/** 【验收评价】删除 */
export const deleteEvaluation = (id: number) => {
  return request.delete({ url: 'trace/evaluation/delete?id=' + id,  })
}

/** 【分包申请】【bpmn流程】发起流程 */
export const submitEvaluation = (data: any) => {
  return request.post({ url: `trace/evaluation/submit?id=${data.id}`, data,  })
}

/** 【验收评价】导出  */
export const exportEvaluation = (params: any) => {
  return request.download({ url: 'trace/evaluation/export-excel', params,  })
}
