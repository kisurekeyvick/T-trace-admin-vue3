import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【用印申请】分页 */
export const getSealApplyPage = (params: any) => {
  return request.get({ url: 'trace/seal-apply/page', params,  })
}

/** 【用印申请】详情 */
export const getSealApply = (id: number) => {
  return request.get({ url: `/trace/seal-apply/get?id=` + id })
}

/** 【用印申请】新增 */
export const createSealApply = (data: any) => {
  return request.post({ url: 'trace/seal-apply/create', data,  })
}

/** 【用印申请】更新 */
export const updateSealApply = (data: any) => {
  return request.put({ url: 'trace/seal-apply/update', data,  })
}

/** 【用印申请】删除 */
export const deleteSealApply = (id: number) => {
  return request.delete({ url: 'trace/seal-apply/delete?id=' + id,  })
}

/** 【用印申请】下载  */
export const exportSealApply = (params: any) => {
  return request.download({ url: 'trace/seal-apply/export-excel', params,  })
}

/** 【用印申请】获取印章图片  */
export const getSealImgList = (params: any) => {
  return request.get({ url: 'trace/seal-apply/default-seal-image-path', params,  })
}

/** 【用印申请】生成电子签章文件并上传 */
export const generateSeal = (params: any) => {
  return request.post({ url: 'trace/seal-apply/generate-e-seal', params,  })
}
