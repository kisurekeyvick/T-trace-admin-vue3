<template>
  <div 
    class="AIChartCore chat-box"
    v-loading="initInfo.initConversation"
  >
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
          :operation-btn="['replay', 'copy']"
          @operation="handleOperation($event, index)"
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
import { ArrowDownIcon, CheckCircleIcon } from 'tdesign-icons-vue-next';
import dayjs from 'dayjs';
import { fetchSSE } from './config';
import type { FetchSSEOptions } from './config';

/** 人员信息 */
const userStore = useUserStore()
const userAvatar = formatAvatarUrl(userStore.getUser.avatar)
const username = userStore.getUser.nickname

/** 初始化信息 */
const initInfo = ref<{
  initConversation: boolean
}>({
  initConversation: false
});

/** SSE fecth请求控制 */
const fetchCancel = ref<{
  controller: AbortController | null
}>({
  controller: null
});

const loading = ref(false)
// 流式数据加载中
const isStreamLoad = ref(false)

/**
 * @desc 聊天组件实例
 */
const chatRef = ref<any>(null);
/** 【聊天列表内容】【操作】滚动到底部 */
const backBottom = () => {
  chatRef?.value?.scrollToBottom({ behavior: 'smooth' });
};

/**
 * @desc 【聊天列表内容】【操作】是否显示回到底部按钮
 */
const isShowToBottom = ref(false);
const handleChatScroll = function ({ e }) {
  const scrollTop = e.target.scrollTop;
  isShowToBottom.value = scrollTop < 0;
};

/**
 * @desc 历史回话内容
 */
const chatList = ref([
  {
    avatar: 'https://tdesign.gtimg.com/site/chat-avatar.png',
    name: 'AI助手',
    datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
    reasoning: '',
    content: `你好${username}！😊 很高兴见到你，有什么我可以帮你的吗？`,
    role: 'assistant',
    duration: 10
  }
]);

const conversationId = ref<string>('')

/**
 * @function
 * @desc 清空历史回话消息
 */
const clearConfirm = function () {
  chatList.value = [];
}

/**
 * @function
 * @desc 停止AI回答问题
 */
const onStop = function () {
  if (fetchCancel.value) {
    fetchCancel.value?.controller?.abort();
    loading.value = false;
    isStreamLoad.value = false;
  }
}

/**
 * @function
 * @desc 对AI的回答做操作
 */
const handleOperation = function (type, itemIndex: number) {
  if (type === 'replay') {
    /** AI重新作答 */
    if (isStreamLoad.value) return
    const item = chatList.value[itemIndex]
    if (!item) return
    item.content = '';
    item.reasoning = '';

    /** 重新回答内容 */
    const preChat = chatList.value[itemIndex + 1];
    regenerateAnswer(preChat.content);
  }
}

/**
 * @function
 * @desc 获取SSE数据
 */
const getSSEData = async (content: string) => {
  loading.value = true
  isStreamLoad.value = true
  const lastItem = chatList.value[0]
  const controller = new AbortController()
  fetchCancel.value = { controller }
  await fetchSSE(() => chatStream({ conversationId: conversationId.value, content }, controller), {
    success(result) {
      loading.value = false
      console.log('获取成功， 数据内容为：', result.data.delta)
      if (result.type === 'delta' && result.data) {
        const { delta } = result.data;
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
    },
    delay: 1000
  })
}

/**
 * @function
 * @desc 重新让AI回答问题
 */
const regenerateAnswer = async (content?: string) => {
  loading.value = true
  isStreamLoad.value = true
  const lastItem = chatList.value[0]
  const controller = new AbortController()
  fetchCancel.value = { controller }
  await fetchSSE(() => regenerateStream({ conversationId: conversationId.value, content }, controller),{
    success(result) {
      loading.value = false
      if (result.type === 'delta' && result.data) {
        const { delta } = result.data;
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
    },
    delay: 100
  })
}

/**
 * @function
 * @desc 点击enter键，发送消息
 */
const inputEnter = function (inputValue: any) {
  if (isStreamLoad.value) {
    return
  }
  if (!inputValue) return

  const msgList: any[] = [
    /** 空消息占位 */
    {
      avatar: 'https://tdesign.gtimg.com/site/chat-avatar.png',
      name: 'AI助手',
      datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
      content: '',
      reasoning: '',
      role: 'assistant'
    },
    /** 自己发送的内容消息 */
    {
      avatar: 'https://tdesign.gtimg.com/site/avatar.jpg',
      name: '自己',
      datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
      content: inputValue,
      role: 'user'
    }
  ];
  chatList.value.unshift(...msgList);
  getSSEData(inputValue);
}

/**
 * @function
 * @desc 获取回话ID
 */
const getConversationID = async () => {
  try {
    initInfo.value.initConversation = true;
    conversationId.value = await startConversation().finally(() => {
      initInfo.value.initConversation = false;
    })
  } catch (e) {
    console.error('start conversation fail', e)
    initInfo.value.initConversation = false;
  }
}

onMounted(() => {
  getConversationID();
})
</script>
<script lang="ts">
export default { name: 'AIChartCore' }
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
