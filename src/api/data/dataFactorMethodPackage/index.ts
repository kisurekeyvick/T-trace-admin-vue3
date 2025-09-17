import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【报价管理】【价格配置】新增因子方法 */
export const createProductPackage = (data: any) => {
  return request.post({ url: 'trace/productPackage/create', data,  })
}

/** 【报价管理】【价格配置】更新因子套餐 */
export const updateProductPackage = (data: any) => {
  return request.put({ url: 'trace/productPackage/update', data,  })
}

/** 【报价管理】【价格配置】分页 */
export const getProductPackageList = (params: any) => {
  return request.get({ url: 'trace/productPackage/page', params,  })
}

/** 【报价管理】【价格配置】详情 */
export const getProductPackageDetail = (params: any) => {
  return request.get({ url: 'trace/productPackage/get', params,  })
}

/** 【报价管理】【价格配置】删除仪器 */
export const deleteProductPackage = (id: number) => {
  return request.delete({ url: 'trace/productPackage/delete?id=' + id,  })
}