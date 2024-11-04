import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/**【获取模板】指标索引 */
export const getIndicatorIndexImportTemplate = (params: any = {}) => {
  return request.get({ url: '/metric/getImportTemplate' })
}

/**【导入模版】指标索引 */
export const importIndicatorIndex = (params: any = {}) => {
  return request.get({ url: '/metric/importIndex' })
}

/**【获取模板】层级关系 */
export const getIndicatorLayerImportTemplate = (params: any = {}) => {
  return request.get({ url: '/category/mcs-log/getImportTemplate' })
}

/** 【导入模版】层级关系 */
export const importIndicatorLayer = (params: any = {}) => {
  return request.get({ url: '/category/mcs-log/importCategory' })
}

/** 【导入】导入comet指标数据 */
export const importCometData = (params: any = {}) => {
  return request.get({ url: '/metricData/importCometData' })
}
