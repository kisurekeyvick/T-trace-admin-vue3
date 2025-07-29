import { cloneDeep } from "lodash-es"

export interface FetchSSEOptions {
  success: (data: any) => void
  fail?: () => void
  complete?: (isOk: boolean, msg?: string) => void
  delay: number
}

export const fetchSSE = async (
  fetchFn: () => Promise<Response>,
  options: FetchSSEOptions = {} as FetchSSEOptions
) => {
  const { success, fail, complete, delay } = options

  const responsePromise = fetchFn().catch((e) => {
    const msg = e.toString() || '流式接口异常';
    complete?.(false, msg)
    return Promise.reject(e)
  })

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

      const bufferArr: string[] = []
      let dataText: string = ''
      const event: { type: string | null; data: any } = { type: null, data: null }

      async function processText({
        done,
        value
      }: ReadableStreamReadResult<Uint8Array>): Promise<void> {
        if (done) {
          complete?.(true)
          return Promise.resolve()
        }
        const chunk = decoder.decode(value)
        const buffers = chunk.toString().split(/\r?\n/)
        bufferArr.push(...buffers)

        console.log('bufferArr', bufferArr)

        const i = 0
        while (i < bufferArr.length) {
          const line = bufferArr[i]
          if (line) {
            dataText += line
            const response = line.slice(11);
            console.log('response', response)
            if (response === '[DONE]') {
              event.type = 'finish'
              dataText = ''
            } else if (response.trim()) {
              const choices = JSON.parse(response.trim())?.choices?.[0]
              if (choices?.finish_reason === 'stop') {
                event.type = 'finish'
                dataText = ''
              } else {
                event.type = 'delta'
                event.data = choices
              }
            }
          }
          if (event.type) {
            const jsonData = JSON.parse(JSON.stringify(event))
            timeQueue(jsonData);
            // success(jsonData);
            event.type = null
            event.data = null
          }
          bufferArr.splice(i, 1)
        }
        return reader!.read().then(processText)
      };

      return reader.read().then(processText)
    }).catch((err) => {
      console.log('解析错误', err)
      fail?.()
    })
}