import dayjs from 'dayjs';

export interface FetchSSEOptions {
  success: (data: any) => void
  fail?: () => void
  complete?: (isOk: boolean, msg?: string) => void
}

export const fetchSSE = async (
  fetchFn: () => Promise<Response>,
  options: FetchSSEOptions = {} as FetchSSEOptions
) => {
  const { success, fail, complete } = options

  let isRun = false;
  const strList: any[] = [];
  const emitSuccess = (event?: any) => {
    if (strList.length > 0) {
      const strItem = strList.shift();
      success(strItem);
      requestAnimationFrame(emitSuccess);
    } else if (strList.length === 0) {
      isRun = false;
    }
  };
  const timeQueue = (jsonData) => {
    const { data: { delta: { role, content, reasoning_content } }, type } = jsonData;
    const list = (content || reasoning_content).split('').map(item => {
      return {
        type,
        data: {
          delta: {
            role,
            ...content && { content: item },
            ...reasoning_content && { reasoning_content: item }
          }
        }
      };
    });
    strList.push(...list);
    if (!isRun) {
      isRun = true;
      requestAnimationFrame(emitSuccess);
    }
  };

  const responsePromise = fetchFn().catch((e) => {
    const msg = e.toString() || '流式接口异常';
    complete?.(false, msg)
    return Promise.reject(e)
  })

  responsePromise
    .then((response) => {
      if (!response?.ok) {
        complete?.(false, response.statusText)
        fail?.()
        throw new Error('Request failed')
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No reader available')

      let buffer = ''
      const event: { type: string | null; data: any } = { type: null, data: null }

      async function processText({
        done,
        value
      }: ReadableStreamReadResult<Uint8Array>): Promise<void> {
        if (done) {
          complete?.(true)
          return Promise.resolve()
        }
        buffer += decoder.decode(value, { stream: true })

        let index = buffer.indexOf('\n\n')
        while (index !== -1) {
          const rawEvent = buffer.slice(0, index).trim()
          buffer = buffer.slice(index + 2)

          if (rawEvent.startsWith('data:')) {
            const dataStr = rawEvent.slice(5).trim()
            if (dataStr) {
              if (dataStr === '[DONE]') {
                event.type = 'finish'
              } else {
                try {
                  const json = JSON.parse(dataStr)
                  const choices = json?.choices?.[0]
                  if (choices?.finish_reason === 'stop') {
                    event.type = 'finish'
                  } else {
                    event.type = 'delta'
                    event.data = choices
                  }
                } catch (err) {
                  console.log('JSON parse error', err)
                }
              }

              if (event.type) {
                if (event.data) {
                  const jsonData = JSON.parse(
                    JSON.stringify({ type: event.type, data: event.data })
                  )
                  timeQueue(jsonData)
                  if (jsonData.type === 'finish') {
                    complete?.(true)
                  }
                } else if (event.type === 'finish') {
                  complete?.(true)
                }
                event.type = null
                event.data = null
              }
            }
          }

          index = buffer.indexOf('\n\n')
        }

        return reader.read().then(processText)
      }

      return reader.read().then(processText)
    }).catch((err) => {
      console.log('解析错误', err)
      fail?.()
    })
}

export const enum RoleEnum {
  user = 'user',
  assistant = 'assistant',
  error = 'error'
}

export interface IChartItem {
  avatar: string
  name: string
  datetime: string
  content?: string
  reasoning?: string
  role: RoleEnum
  [key: string]: any
}

const aiNameList = {
  [RoleEnum.user]: '自己',
  [RoleEnum.assistant]: 'AI助手'
}

/** AI机器人头像 */
const assistantAvatar = 'https://tdesign.gtimg.com/site/chat-avatar.png';

/**
 * @function
 * @desc 获取默认助手问候语
 * @param username 
 * @returns 
 */
export const getDefaultAssistantChart = (username: string): IChartItem => ({
  avatar: assistantAvatar,
  name: aiNameList[RoleEnum.assistant],
  datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
  reasoning: '',
  content: `你好${username}！😊 很高兴见到你，有什么我可以帮你的吗？`,
  role: RoleEnum.assistant,
  duration: 10
});

/**
 * @function
 * @desc 按下enter键，默认创建2条记录
 * @param inputValue 
 * @param options 
 * @returns 
 */
export const buildChartWhenInputEnter = (inputValue: string, options: {
  userAvatar: string
}): IChartItem[] => {
  return [
    /** 空消息占位 */
    {
      avatar: assistantAvatar,
      name: aiNameList[RoleEnum.assistant],
      datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
      content: '',
      reasoning: '',
      role: RoleEnum.assistant
    },
    /** 自己发送的内容消息 */
    {
      avatar: options.userAvatar || assistantAvatar,
      name: '自己',
      datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
      content: inputValue,
      role: RoleEnum.user
    }
  ]
}

/**
 * @function
 * @desc format历史对话记录
 * @param historyList 
 * @param options 
 * @returns 
 */
export const formatHistoryConversation = (historyList: Array<{
  content?: string
  reasoning?: string
  role: RoleEnum
  timestamp: number
}>, options: {
  userAvatar: string
  username: string
}): IChartItem[] => {
  const avatarList = {
    [RoleEnum.user]: options.userAvatar || assistantAvatar,
    [RoleEnum.assistant]: assistantAvatar
  }

  console.log('historyList', historyList)

  return historyList.sort((x, y) => y.timestamp - x.timestamp).map(item => {
    const { content, role, timestamp, reasoning } = item;
    return {
      avatar: avatarList[role],
      name: aiNameList[role],
      datetime: `${dayjs(new Date(timestamp)).format('YYYY/MM/DD HH:mm:ss')}}`,
      ...reasoning && { reasoning },
      ...content && { content },
      role,
      duration: 10
    }
  });
}