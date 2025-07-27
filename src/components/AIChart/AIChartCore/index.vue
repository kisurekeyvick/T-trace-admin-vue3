<template>
  <div class="AIChartCore chat-box">
    <t-chat
      ref="chatRef"
      :clear-history="chatList.length > 0 && !isStreamLoad"
      :data="chatList"
      :text-loading="loading"
      :is-stream-load="isStreamLoad"
      style="height: 600px"
      @scroll="handleChatScroll"
      @clear="clearConfirm"
    >
      <!-- eslint-disable vue/no-unused-vars -->
      <template #content="{ item, index }">
        <t-chat-reasoning v-if="item.reasoning?.length > 0" expand-icon-placement="right">
          <template #header>
            <t-chat-loading v-if="isStreamLoad && item.content.length === 0" text="思考中..." />
            <div v-else style="display: flex; align-items: center">
              <CheckCircleIcon
                style="color: var(--td-success-color-5); font-size: 20px; margin-right: 8px"
              />
              <span>已深度思考</span>
            </div>
          </template>
          <t-chat-content v-if="item.reasoning.length > 0" :content="item.reasoning" />
        </t-chat-reasoning>
        <t-chat-content v-if="item.content.length > 0" :content="item.content" />
      </template>
      <template #actions="{ item, index }">
        <t-chat-action
          :content="item.content"
          :operation-btn="['good', 'bad', 'replay', 'copy']"
          @operation="handleOperation"
        />
      </template>
      <template #footer>
        <t-chat-input :stop-disabled="isStreamLoad" @send="inputEnter" @stop="onStop" />
      </template>
    </t-chat>
    <t-button v-show="isShowToBottom" variant="text" class="bottomBtn" @click="backBottom">
      <div class="to-bottom">
        <ArrowDownIcon />
      </div>
    </t-button>
  </div>
</template>
<script lang="ts" setup>
import { useUserStore } from '@/store/modules/user'
import { formatAvatarUrl } from '@/utils/common'
import { startConversation, chatStream, regenerateStream } from '@/api/ai/chart'
import { ArrowDownIcon, CheckCircleIcon } from 'tdesign-icons-vue-next'
import dayjs from 'dayjs'

const userStore = useUserStore()
const userAvatar = formatAvatarUrl(userStore.getUser.avatar)
const username = userStore.getUser.nickname

const fetchCancel = ref(null)
const loading = ref(false)
// 流式数据加载中
const isStreamLoad = ref(false)

const chatRef = ref(null)
const isShowToBottom = ref(false)
// 滚动到底部
const backBottom = () => {
  chatRef.value.scrollToBottom({
    behavior: 'smooth'
  })
}
// 是否显示回到底部按钮
const handleChatScroll = function ({ e }) {
  const scrollTop = e.target.scrollTop
  isShowToBottom.value = scrollTop < 0
}
// 清空消息
const clearConfirm = function () {
  chatList.value = []
}
const handleOperation = function (type, options) {
  if (type === 'replay') {
    if (isStreamLoad.value) return
    const index = options?.index
    const item = chatList.value[index]
    if (!item) return
    item.content = ''
    item.reasoning = ''
    regenerateAnswer(options.content)
  }
}
// 倒序渲染
const chatList = ref([
  // {
  //   content: `模型由<span>hunyuan</span>变为<span>GPT4</span>`,
  //   role: 'model-change',
  //   reasoning: '',
  // },
  {
    avatar: 'https://tdesign.gtimg.com/site/chat-avatar.png',
    name: 'AI助手',
    datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
    reasoning: '',
    content: `你好${username}！😊 很高兴见到你，有什么我可以帮你的吗？`,
    role: 'assistant',
    duration: 10
  }
  // {
  //   avatar: userAvatar,
  //   name: '自己',
  //   datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
  //   content: '你好',
  //   role: 'user',
  //   reasoning: '',
  // },
])

const conversationId = ref<string>('')

onMounted(async () => {
  try {
    conversationId.value = await startConversation()
  } catch (e) {
    console.error('start conversation fail', e)
  }
})

const onStop = function () {
  if (fetchCancel.value) {
    fetchCancel.value?.controller.abort()
    loading.value = false
    isStreamLoad.value = false
  }
}

interface FetchSSEOptions {
  success: (data: any) => void
  fail?: () => void
  complete?: (isOk: boolean, msg?: string) => void
}

const fetchSSE = async (
  fetchFn: () => Promise<Response>,
  options: FetchSSEOptions = {} as FetchSSEOptions
) => {
  const { success, fail, complete } = options

  const responsePromise = fetchFn().catch((e) => {
    const msg = e.toString() || '流式接口异常'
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

      const bufferArr: string[] = []
      let dataText = ''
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
        let i = 0
        while (i < bufferArr.length) {
          const line = bufferArr[i]
          if (line) {
            dataText += line
            const response = line.slice(6)
            if (response === '[DONE]') {
              event.type = 'finish'
              dataText = ''
            } else {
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
            success(jsonData)
            event.type = null
            event.data = null
          }
          bufferArr.splice(i, 1)
        }
        return reader.read().then(processText)
      }

      return reader.read().then(processText)
    })
    .catch(() => {
      fail?.()
    })
}

const handleData = async (content: string) => {
  loading.value = true
  isStreamLoad.value = true
  const lastItem = chatList.value[0]
  const controller = new AbortController()
  fetchCancel.value = { controller }
  await fetchSSE(() => chatStream({ conversationId: conversationId.value, content }, controller), {
    success(result) {
      loading.value = false
      if (result.type === 'delta' && result.data) {
        const delta = result.data
        if (delta.reasoning_content) {
          lastItem.reasoning += delta.reasoning_content
        }
        if (delta.content) {
          lastItem.content += delta.content
        }
      }
    },
    complete(isOk, msg) {
      if (!isOk) {
        lastItem.role = 'error'
        lastItem.content = msg
        lastItem.reasoning = msg
      }
      lastItem.duration = 0
      isStreamLoad.value = false
      loading.value = false
    }
  })
}

const regenerateAnswer = async (content?: string) => {
  loading.value = true
  isStreamLoad.value = true
  const lastItem = chatList.value[0]
  const controller = new AbortController()
  fetchCancel.value = { controller }
  await fetchSSE(
    () => regenerateStream({ conversationId: conversationId.value, content }, controller),
    {
      success(result) {
        loading.value = false
        if (result.type === 'delta' && result.data) {
          const delta = result.data
          if (delta.reasoning_content) {
            lastItem.reasoning += delta.reasoning_content
          }
          if (delta.content) {
            lastItem.content += delta.content
          }
        }
      },
      complete(isOk, msg) {
        if (!isOk) {
          lastItem.role = 'error'
          lastItem.content = msg
          lastItem.reasoning = msg
        }
        lastItem.duration = 0
        isStreamLoad.value = false
        loading.value = false
      }
    }
  )
}

const inputEnter = function (inputValue: any) {
  if (isStreamLoad.value) {
    return
  }
  if (!inputValue) return
  const params = {
    avatar: 'https://tdesign.gtimg.com/site/avatar.jpg',
    name: '自己',
    datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
    content: inputValue,
    role: 'user'
  }
  chatList.value.unshift(params)
  // 空消息占位
  const params2 = {
    avatar: 'https://tdesign.gtimg.com/site/chat-avatar.png',
    name: 'AI助手',
    datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
    content: '',
    reasoning: '',
    role: 'assistant'
  }
  chatList.value.unshift(params2)
  handleData(inputValue)
}
</script>
<script lang="ts">
export default { name: 'AIChartCore' }
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
