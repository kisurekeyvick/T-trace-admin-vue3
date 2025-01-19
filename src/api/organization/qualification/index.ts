import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【资质管理】新增资质 */
export const createQualification = (data: any) => {
  return request.post({ url: 'trace/qualification/create', data })
}

/** 【资质管理】更新资质 */
export const updateQualification = (data: any) => {
  return request.put({ url: 'trace/qualification/update', data })
}

/** 【资质管理】资质分页 */
export const getQualificationList = (params: any) => {
  return request.get({ url: 'trace/qualification/page', params })
}

/** 【资质管理】删除资质 */
export const deleteQualification = (id: number) => {
  return request.delete({ url: 'trace/qualification/delete?id=' + id })
}
