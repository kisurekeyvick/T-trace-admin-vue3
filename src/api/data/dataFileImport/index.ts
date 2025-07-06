import request from '@/config/axios';
import { getRefreshToken } from '@/utils/auth';
import { getParamsToQuery } from '@/utils/common';

/** 【数据管理】【文件导入】查询导入状态 */
export const getImportFileStatus = (params: any) => {
  return request.get({ url: 'trace/product/query-status', params })
}

/** 【数据管理】【文件导入】下载错误报告 */
export const downloadErrorReport = (params: any) => {
  return request.download({ url: 'trace/product/download-error-report', params })
}