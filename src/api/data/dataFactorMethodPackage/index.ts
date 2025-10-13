import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【数据管理】【因子套餐】新增 */
export const createProductPackage = (data: any) => {
  return request.post({ url: 'trace/package/create', data,  })
}

/** 【数据管理】【因子套餐】更新 */
export const updateProductPackage = (data: any) => {
  return request.put({ url: 'trace/package/update', data,  })
}

/** 【数据管理】【因子套餐】分页 */
export const getProductPackageList = (params: any) => {
  return request.get({ url: 'trace/package/page', params,  })
}

/** 【数据管理】【因子套餐】详情 */
export const getProductPackageDetail = (params: any) => {
  return request.get({ url: 'trace/package/get', params,  })
}

/** 【数据管理】【因子套餐】删除 */
export const deleteProductPackage = (id: number) => {
  return request.delete({ url: 'trace/package/delete?id=' + id,  })
}

/** 【仪器设备】【因子套餐】导出 */
export const exportProductPackage = (params: any) => {
  return request.download({ url: 'trace/package/export-excel', params })
}

/** 【数据管理】【因子套餐】【套餐关联产品因子】创建 */
export const createPackageProductPackage = (data: any) => {
  return request.post({ url: 'trace/package-product/create', data })
}

/** 【仪器设备】【因子套餐】【套餐关联产品因子】删除 */
export const deletePackageProductPackage = (id: string) => {
  return request.delete({ url: 'trace/package-product/delete?id=' + id })
}
