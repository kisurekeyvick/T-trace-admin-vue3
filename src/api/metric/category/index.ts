import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【分类管理】更新分类 */
export const updateCategory = (data: any) => {
  return request.put({ url: 'category/update', data })
}

/** 【分类管理】分类分页 */
export const getCategoryList = (params: any) => {
  return request.get({ url: 'category/list', params })
}

/** 【分类管理】创建分类 */
export const createCategory = (data: any) => {
  return request.post({ url: 'category/create', data })
}

/** 【分类管理】获得层级关系导入模板 */
export const getCategoryImportTemplate = (params: any = {}) => {
  return request.download({ url: 'category/getImportTemplate', params })
}

/** 【分类管理】删除分类 */
export const deleteCategory = (id: number) => {
  return request.delete({ url: 'category/delete?id=' + id })
}