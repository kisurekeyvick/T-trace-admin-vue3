import request from '@/config/axios'
import { config } from '@/config/axios/config'
import { getAccessToken, formatToken } from '@/utils/auth'

/** AI对话接口 */
export const aichat = (data: any) => {
  return request.post({ url: '/aichat', data })
}

// Start a new conversation and return its ID
export const startConversation = () => {
  return request.post<string>({ url: '/aichat/conversation/start' })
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
  return fetch(`${config.base_url}/aichat/stream`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
    signal: controller.signal
  })
}

// Regenerate the last response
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
