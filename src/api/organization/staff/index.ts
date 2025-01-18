import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【员工管理】新增员工 */
export const createStaff = (data: any) => {
  return request.post({ url: 'trace/customer/create', data })
}

/** 【员工管理】更新员工 */
export const updateStaff = (data: any) => {
  return request.put({ url: 'trace/customer/update', data })
}

/** 【员工管理】员工分页 */
export const getStaffList = (params: any) => {
  return request.get({ url: 'trace/employees/page', params })
}

/** 【员工管理】获得员工导入模板 */
export const getStaffImportTemplate = (params: any = {}) => {
  return request.download({ url: 'staff/getImportTemplate', params })
}

/** 【员工管理】删除员工 */
export const deleteStaff = (id: number) => {
  return request.delete({ url: 'trace/customer/delete?id=' + id })
}