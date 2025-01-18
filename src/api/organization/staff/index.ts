import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【员工管理】新增员工 */
export const createStaff = (data: any) => {
  return request.post({ url: 'trace/employees/create', data })
}

/** 【员工管理】更新员工 */
export const updateStaff = (data: any) => {
  return request.put({ url: 'trace/employees/update', data })
}

/** 【员工管理】员工分页 */
export const getStaffList = (params: any) => {
  return request.get({ url: 'trace/employees/page', params })
}

/** 【员工管理】获得员工导入模板 */
export const getStaffImportTemplate = (params: any = {}) => {
  return request.download({ url: 'trace/employees/getImportTemplate', params })
}

/** 【员工管理】删除员工 */
export const deleteStaff = (id: number) => {
  return request.delete({ url: 'trace/employees/delete?id=' + id })
}

/** 【员工管理】获取员工角色 */
export const getUserRole = () => {
  const params = {
    pageNo: 1,
    pageSize: 50
  };
  return request.get({ url: 'system/role/page', params })
}