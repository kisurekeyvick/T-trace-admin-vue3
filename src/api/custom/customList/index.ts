import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【客户管理】【客户配置】新增员工 */
export const createCustomer = (data: any) => {
  return request.post({ url: 'trace/customer/create', data })
}

/** 【客户管理】【客户配置】更新员工 */
export const updateCustomer = (data: any) => {
  return request.put({ url: 'trace/customer/update', data })
}

/** 【客户管理】【客户配置】分页 */
export const getCustomerList = (params: any) => {
  return request.get({ url: 'trace/customer/page', params })
}

/** 【客户管理】【客户配置】获得客户导入模板 */
export const getCustomerImportTemplate = (params: any = {}) => {
  return request.download({ url: 'trace/customer/getImportTemplate', params })
}

/** 【客户管理】【客户配置】客户详情 */
export const getCustomerDetail = (params: any) => {
  return request.get({ url: 'trace/customer/get', params })
}

/** 【客户管理】【客户配置】删除客户 */
export const deleteCustomer = (id: number) => {
  return request.delete({ url: 'trace/customer/delete?id=' + id })
}