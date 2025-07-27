import request from '@/config/axios';
import { config } from '@/config/axios/config';
import { getAccessToken, formatToken } from '@/utils/auth';

/** 【检测分析】【分析方法】新增 */
export const aichat = (data: any) => {
  return request.post({ url: 'trace/app-api/aichat', data })
}

// Start a new conversation and return its ID
export const startConversation = () => {
  return request.post<string>({ url: 'trace/app-api/aichat/conversation/start' })
}

// Send message and get streaming response
export const chatStream = (
  data: { conversationId?: string; content: string },
  controller: AbortController
) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }
  const token = getAccessToken()
  if (token) headers['Authorization'] = formatToken(token)

  return fetch(`${config.base_url}/trace/app-api/aichat/stream`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    signal: controller.signal
  })
}

