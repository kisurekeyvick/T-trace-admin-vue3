import request from '@/config/axios';

/** 【数据管理】【样品类型】新增样品类型 */
export const createSampleType = (data: any) => {
  return request.post({ url: 'trace/sample-type/create', data })
}

/** 【数据管理】【样品类型】更新样品类型 */
export const updateSampleType = (data: any) => {
  return request.put({ url: 'trace/sample-type/update', data })
}

/** 【数据管理】【样品类型】分页 */
export const getSampleTypeList = (params: any) => {
  return request.get({ url: 'trace/sample-type/page', params })
}

/** 【数据管理】【样品类型】删除 */
export const deletSampleType = (id: number) => {
  return request.delete({ url: 'trace/sample-type/delete?id=' + id })
}