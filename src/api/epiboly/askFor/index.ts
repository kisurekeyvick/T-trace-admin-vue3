import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【意见征求】分页 */
export const getAskForList = (params: any) => {
  return request.get({ url: 'trace/advice-solicitation/page', params,  })
}

/** 【意见征求】合同详情 */
export const getAskForDetail = (params: any) => {
  return request.get({ url: 'trace/advice-solicitation/get', params,  })
}

/** 【意见征求】新增合同 */
export const createAskFor = (data: any) => {
  return request.post({ url: 'trace/advice-solicitation/create', data,  })
}

/** 【意见征求】更新合同 */
export const updateAskFor = (data: any) => {
  return request.put({ url: 'trace/advice-solicitation/update', data,  })
}

/** 【意见征求】删除合同 */
export const deleteAskFor = (id: number) => {
  return request.delete({ url: 'trace/advice-solicitation/delete?id=' + id,  })
}

/** 【分包申请】【bpmn流程】发起流程 */
export const submitAskFor = (data: any) => {
  return request.post({ url: `trace/advice-solicitation/submit?id=${data.id}`, data,  })
}

/** 【意见征求】下载  */
export const exportAskFor = (params: any) => {
  return request.download({ url: 'trace/advice-solicitation/export-excel', params,  })
}
