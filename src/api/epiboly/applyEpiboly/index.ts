import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【分包申请】分页 */
export const getEpibolyList = (params: any) => {
  return request.get({ url: 'trace/epiboly/page', params,  })
}

/** 【分包申请】分包详情 */
export const getEpibolyDetail = (params: any) => {
  return request.get({ url: 'trace/epiboly/get', params,  })
}

/** 【分包申请】新增分包 */
export const createEpiboly = (data: any) => {
  return request.post({ url: 'trace/epiboly/create', data,  })
}

/** 【分包申请】更新分包 */
export const updateEpiboly = (data: any) => {
  return request.put({ url: 'trace/epiboly/update', data,  })
}

/** 【分包申请】删除分包 */
export const deleteEpiboly = (id: number) => {
  return request.delete({ url: 'trace/epiboly/delete?id=' + id,  })
}

/** 【分包申请】下载  */
export const exportEpiboly = (params: any) => {
  return request.download({ url: 'trace/epiboly/export-excel', params,  })
}
