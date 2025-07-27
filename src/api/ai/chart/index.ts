import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【检测分析】【分析方法】新增 */
export const aichat = (data: any) => {
  return request.post({ url: 'trace/app-api/aichat', data })
}
