import request from '@/config/axios';

/** 【数据管理】【消息中心】分页 */
export const getMessageList = (params: any) => {
  return request.get({ url: 'trace/message/page', params })
}

