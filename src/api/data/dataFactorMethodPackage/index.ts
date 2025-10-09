import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【数据管理】【因子套餐】新增因子方法 */
export const createProductPackage = (data: any) => {
  return request.post({ url: 'trace/package-product/create', data,  })
}

/** 【数据管理】【因子套餐】更新因子套餐 */
export const updateProductPackage = (data: any) => {
  return request.put({ url: 'trace/package-product/update', data,  })
}

/** 【数据管理】【因子套餐】分页 */
export const getProductPackageList = (params: any) => {
  return request.get({ url: 'trace/package-product/page', params,  })
}

/** 【数据管理】【因子套餐】详情 */
export const getProductPackageDetail = (params: any) => {
  return request.get({ url: 'trace/package-product/get', params,  })
}

/** 【数据管理】【因子套餐】删除仪器 */
export const deleteProductPackage = (id: number) => {
  return request.delete({ url: 'trace/package-product/delete?id=' + id,  })
}

/** 【仪器设备】【因子套餐】导出 */
export const exportProductPackage = (params: any) => {
  return request.download({ url: 'trace/package-product/export-excel', params })
}
