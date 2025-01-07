import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【组织管理】【员工管理】新增员工 */
export const createStaff = (data: any) => {
  return request.post({ url: 'staff/create', data })
}

/** 【组织管理】【员工管理】更新员工 */
export const updateStaff = (data: any) => {
  return request.put({ url: 'staff/update', data })
}

/** 【分类管理】分类分页 */
export const getStaffList = (params: any) => {
  return request.get({ url: 'staff/list', params })
}

/** 【分类管理】获得层级关系导入模板 */
export const getStaffImportTemplate = (params: any = {}) => {
  return request.download({ url: 'staff/getImportTemplate', params })
}

/** 【分类管理】删除分类 */
export const deleteStaff = (id: number) => {
  return request.delete({ url: 'staff/delete?id=' + id })
}