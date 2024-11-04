import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';


/** 【指标管理】更新指标基础数据 */
export const updateIndicator = (data: any) => {
  return request.put({ url: 'metric/updateMetric', data })
}

/** 【指标管理】分页 */
export const getIndicatorList = (data: any) => {
  return request.post({ url: 'metric/page', data })
}

/** 【指标管理】创建指标 */
export const createIndicator = (data: any) => {
  return request.post({ url: 'metric/createMetric', data })
}

/**【指标管理】导入指标索引 */
// export const metricImport = (params: any) => {
//   return request.post({ url: 'metric/importIndex', params })
// }

/**【指标管理】获得指标索引导入模板 */   
export const getIndicatorImportTemplate = (params = {}) => {
  return request.download({ url: 'metric/getImportTemplate', params })
}

/**【指标管理】删除指标 */
export const deleteIndicator = (id: number) => {
  return request.delete({ url: 'metric/deleteMetric?id=' + id })
}