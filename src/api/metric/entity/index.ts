import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';


/** 【实体管理】更新指标基础数据 */
export const updateEntity = (data: any) => {
  return request.post({ url: 'MasEntity/update', data })
}

/** 【实体管理】分页 */
export const getEntityList = (params: any) => {
  return request.get({ url: 'MasEntity/list', params })
}

/** 【实体管理】创建指标 */
export const createEntity = (data: any) => {
  return request.post({ url: 'MasEntity/create', data })
}

/**【实体管理】导入 */
// export const metricImport = (params: any) => {
//   return request.post({ url: 'metric/importIndex', params })
// }

/**【实体管理】获得导入模板 */   
export const getEntityImportTemplate = (params = {}) => {
  return request.download({ url: 'metric/getImportTemplate', params })
}

/**【实体管理】删除指标 */
export const deleteEntity = (id: number) => {
  return request.delete({ url: 'MasEntity/delete?id=' + id })
}