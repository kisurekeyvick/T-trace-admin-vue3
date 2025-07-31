import request from '@/config/axios'
import { config } from '@/config/axios/config'
import { getAccessToken, formatToken } from '@/utils/auth'

/** AI对话接口 */
export const aichat = (data: any) => {
  return request.post({ url: '/aichat', data })
}

/** 创建新会话ID */
export const startConversation = () => {
  return request.post<string>({ url: '/aichat/conversation/start' })
}

/** 创建SSE */
export const chatStream = (
  data: { conversationId?: string; content: string },
  controller: AbortController
) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }
  const token = getAccessToken()
  if (token) headers['Authorization'] = formatToken(token)
  return fetch(`${config.base_url}/aichat/stream`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    signal: controller.signal
  })
}

/** 重新生成SSE */
export const regenerateStream = (
  data: { conversationId: string; content?: string },
  controller: AbortController
) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }
  const token = getAccessToken()
  if (token) headers['Authorization'] = formatToken(token)
  return fetch(`${config.base_url}/aichat/regenerate`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    signal: controller.signal
  })
}

/** Trim conversation items after the specified count */
export const trimConversationAfter = (id: string, count: number) => {
  return request.delete({ url: `/aichat/conversation/${id}/after/${count}` })
}

/** 【AI对话】【获取历史会话】 */
export const getHistoryConversation = (id: string) => {
  return request.get({ url: `/aichat/conversation/${id}`})
}

/** 【AI对话】【获取全量会话ID】 */
export const getMyConversationIDList = () => {
  return request.get({ url: `/aichat/conversation/my`})
}

/** 【AI对话】【删除会话】 */
export const deleteHistoryConversation = (id: string) => {
  return request.delete({ url: `/aichat/conversation/${id}`})
}

/** 【AI对话】【删除全部会话】 */
export const clearAllConversation = () => {
  return request.delete({ url: `/aichat/admin/conversation/clear`})
}

/** 【AI对话】【会话分页】 */
export const getConversationPage = (params: any) => {
  return request.get({ url: '/aichat/admin/conversation/page', params })
}

