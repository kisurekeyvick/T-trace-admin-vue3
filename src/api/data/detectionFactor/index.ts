import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【检测因子管理】新增因子 */
export const createDetectionFactor = (data: any) => {
  return request.post({ url: 'trace/detection-factor/create', data })
}

/** 【数据管理】【检测因子管理】更新因子 */
export const updateDetectionFactor = (data: any) => {
  return request.put({ url: 'trace/detection-factor/update', data })
}

/** 【数据管理】【检测因子管理】分页 */
export const getDetectionFactorList = (params: any) => {
  return request.get({ url: 'trace/detection-factor/page', params })
}

/** 【数据管理】【检测因子管理】删除客户 */
export const deleteDetectionFactor = (id: number) => {
  return request.delete({ url: 'trace/detection-factor/delete?id=' + id })
}
