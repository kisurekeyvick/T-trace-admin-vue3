import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【数据管理】【检测方法】新增 */
export const createDetectionMethod = (data: any) => {
  return request.post({ url: 'trace/detection-method/create', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【数据管理】【检测方法】更新 */
export const updateDetectionMethod = (data: any) => {
  return request.put({ url: 'trace/detection-method/update', data, useBaseUrl: useDEVBaseUrl() })
}

/** 【数据管理】【检测方法】分页 */
export const getDetectionMethodList = (params: any) => {
  return request.get({ url: 'trace/detection-method/page', params, useBaseUrl: useDEVBaseUrl() })
}

/** 【数据管理】【检测方法】删除 */
export const deleteDetectionMethod = (id: number) => {
  return request.delete({ url: 'trace/detection-method/delete?id=' + id, useBaseUrl: useDEVBaseUrl() })
}
