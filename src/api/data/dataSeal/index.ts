import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【印章管理】分页 */
export const getSealManagePage = (params: any) => {
  return request.get({ url: `/trace/seal-manage/page`, params })
}

/** 【数据管理】【印章管理】详情 */
export const getSealManage = (id: number) => {
  return request.get({ url: `/trace/seal-manage/get?id=` + id })
}

/** 【数据管理】【印章管理】新增 */
export const createSealManage = (data: any) => {
  return request.post({ url: `/trace/seal-manage/create`, data })
}

/** 【数据管理】【印章管理】修改 */
export const updateSealManage = (data: any) => {
  return request.put({ url: `/trace/seal-manage/update`, data })
}

/** 【数据管理】【印章管理】删除 */
export const deleteSealManage = (id: number) => {
  return request.delete({ url: `/trace/seal-manage/delete?id=` + id })
}

/** 【数据管理】【印章管理】导出 */
export const exportSealManage = (params: any) => {
  return request.download({ url: `/trace/seal-manage/export-excel`, params })
}