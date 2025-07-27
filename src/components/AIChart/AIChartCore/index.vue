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
              <CheckCircleIcon style="color: var(--td-success-color-5); font-size: 20px; margin-right: 8px" />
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
import { useUserStore } from '@/store/modules/user';
import { formatAvatarUrl } from '@/utils/common';
import { startConversation, chatStream } from '@/api/ai/chart';
import { ArrowDownIcon, CheckCircleIcon } from 'tdesign-icons-vue-next';
import dayjs from 'dayjs';

const userStore = useUserStore();
const userAvatar = formatAvatarUrl(userStore.getUser.avatar);
const username = userStore.getUser.nickname;

const fetchCancel = ref(null);
const loading = ref(false);
// 流式数据加载中
const isStreamLoad = ref(false);

const chatRef = ref(null);
const isShowToBottom = ref(false);
// 滚动到底部
const backBottom = () => {
  chatRef.value.scrollToBottom({
    behavior: 'smooth',
  });
};
// 是否显示回到底部按钮
const handleChatScroll = function ({ e }) {
  const scrollTop = e.target.scrollTop;
  isShowToBottom.value = scrollTop < 0;
};
// 清空消息
const clearConfirm = function () {
  chatList.value = [];
};
const handleOperation = function (type, options) {
  console.log('handleOperation', type, options);
};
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
    duration: 10,
  },
  // {
  //   avatar: userAvatar,
  //   name: '自己',
  //   datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
  //   content: '你好',
  //   role: 'user',
  //   reasoning: '',
  // },
]);

const conversationId = ref<string>('');

onMounted(async () => {
  try {
    conversationId.value = await startConversation();
  } catch (e) {
    console.error('start conversation fail', e);
  }
});

const onStop = function () {
  if (fetchCancel.value) {
    fetchCancel.value?.controller.close();
    loading.value = false;
    isStreamLoad.value = false;
  }
};

const fetchSSE = async (fetchFn, options) => {
  const response = await fetchFn();
  const { success, fail, complete } = options;
  if (!response.ok) {
    complete?.(false, response.statusText);
    fail?.();
    return;
  }
  const reader = response?.body?.getReader();
  const decoder = new TextDecoder();
  if (!reader) return;
  let buffer = '';

  reader.read().then(function processText({ done, value }) {
    if (done) {
      complete?.(true);
      return;
    }

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split(/\n\n/);
    buffer = parts.pop() || '';
    parts.forEach((part) => {
      const line = part.trim().replace(/^data:\s*/, '');
      if (!line) return;
      try {
        const jsonData = JSON.parse(line);
        success(jsonData);
      } catch (e) {
        console.error('sse parse error', e);
      }
    });
    reader.read().then(processText);
  });
};

const handleData = async (content: string) => {
  loading.value = true;
  isStreamLoad.value = true;
  const lastItem = chatList.value[0];
  const controller = new AbortController();
  fetchCancel.value = { controller };
  await fetchSSE(
    () => chatStream({ conversationId: conversationId.value, content }, controller),
    {
      success(result) {
        loading.value = false;
        const delta = result.choices?.[0]?.delta || {};
        if (delta.reasoning_content) {
          lastItem.reasoning += delta.reasoning_content;
        }
        if (delta.content) {
          lastItem.content += delta.content;
        }
      },
      complete(isOk, msg) {
        if (!isOk) {
          lastItem.role = 'error';
          lastItem.content = msg;
          lastItem.reasoning = msg;
        }
        lastItem.duration = 0;
        isStreamLoad.value = false;
        loading.value = false;
      },
    }
  );
};

const inputEnter = function (inputValue: any) {
  if (isStreamLoad.value) {
    return;
  }
  if (!inputValue) return;
  const params = {
    avatar: 'https://tdesign.gtimg.com/site/avatar.jpg',
    name: '自己',
    datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
    content: inputValue,
    role: 'user',
  };
  chatList.value.unshift(params);
  // 空消息占位
  const params2 = {
    avatar: 'https://tdesign.gtimg.com/site/chat-avatar.png',
    name: 'AI助手',
    datetime: `${dayjs().format('YYYY/MM/DD HH:mm:ss')}`,
    content: '',
    reasoning: '',
    role: 'assistant',
  };
  chatList.value.unshift(params2);
  handleData(inputValue);
};

</script>
<script lang="ts">
export default { name: 'AIChartCore' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>