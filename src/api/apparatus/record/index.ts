import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【设备管理】【设备使用记录】分类分页 */
export const getRecordList = (params: any) => {
  return request.get({ url: 'record/list', params })
}

/** 【分类管理】【设备使用记录】删除 */
export const deleteRecord = (id: number) => {
  return request.delete({ url: 'Record/delete?id=' + id })
}