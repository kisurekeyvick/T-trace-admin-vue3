import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';
import { useDEVBaseUrl } from '@/config/axios/config';

/** 【报价管理】【价格配置】新增因子方法 */
export const createMall = (data: any) => {
  return request.post({ url: 'trace/product/create', data,  })
}

/** 【报价管理】【价格配置】更新因子套餐 */
export const updateMall = (data: any) => {
  return request.put({ url: 'trace/product/update', data,  })
}

/** 【报价管理】【价格配置】分页 */
export const getMallList = (params: any) => {
  return request.get({ url: 'trace/product/page', params,  })
}

/** 【报价管理】【价格配置】分页V2 */
export const getMallPage = (params: any) => {
  return request.get({ url: 'trace/product/list', params,  })
}

/** 【报价管理】【价格配置】详情 */
export const getMallDetail = (params: any) => {
  return request.get({ url: 'trace/product/get', params,  })
}

/** 【报价管理】【价格配置】删除仪器 */
export const deleteMall = (id: number) => {
  return request.delete({ url: 'trace/product/delete?id=' + id,  })
}

/** 【报价管理】【价格配置】基于报价单号返回因子方法列表 */
export const getFactorMethodByBussinessId = (params: any) => {
  return request.get({ url: 'trace/product/business/list', params })
}

/** 【报价管理】【价格配置】根据方法因子查询对应模板 */
export const getSampleTempateByFactorMethodIDS = (productIds: string) => {
  return request.get({ url: `trace/product/list?productIds=${productIds}`})
}

/** 【报价管理】【价格配置】根据因子查询对应模板 */
export const getSampleTempateByFactorID = (detectionId: string) => {
  return request.get({ url: `trace/product/list?detectionId=${detectionId}`})
}
