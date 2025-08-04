<template>
  <div class="AIChartCore chat-box" v-loading="initInfo.initConversation">
    <slot name='back'></slot>

    <t-chat
      ref="chatRef"
      :layout="props.layout || 'both'"
      :clear-history="chatList.length > 0 && !isStreamLoad && readable !== true"
      :data="chatList"
      :text-loading="loading"
      :is-stream-load="isStreamLoad"
      animation="skeleton"
      :style="{
        height: height || '600px',
      }"
      @scroll="handleChatScroll"
      @clear="clearConfirm"
    >
      <!-- eslint-disable vue/no-unused-vars -->
      <template #content="{ item, index }">
        <t-chat-reasoning v-if="item.reasoning?.length > 0" expand-icon-placement="right">
          <template #header>
            <t-chat-loading
              v-if="isStreamLoad && (item?.content?.length ?? 0) === 0"
              text="思考中..."
            />
            <div v-else style="display: flex; align-items: center">
              <CheckCircleIcon
                style="
                  margin-right: 8px;
                  font-size: 20px;
                  color: var(--td-success-color-5);
                "
              />
              <span>已深度思考</span>
            </div>
          </template>
          <t-chat-content
            v-if="(item?.reasoning?.length ?? 0) > 0"
            :content="item.reasoning"
          />
        </t-chat-reasoning>
        <t-chat-content v-if="(item?.content?.length ?? 0) > 0" :content="item.content" />
      </template>
      <template #actions="{ item, index }">
        <t-chat-action
          :content="item.content"
          :operation-btn="operationBtn"
          @operation="handleOperation($event, index)"
        />
      </template>
      <template #footer>
        <template v-if="!readable">
          <t-chat-input :stop-disabled="isStreamLoad" @send="inputEnter" @stop="onStop" />
        </template>
      </template>
    </t-chat>
    <t-button
      v-show="isShowToBottom"
      variant="text"
      class="bottomBtn"
      @click="backBottom"
    >
      <div class="to-bottom">
        <ArrowDownIcon />
      </div>
    </t-button>
  </div>
</template>
<script lang="ts" setup>
import { useUserStore } from "@/store/modules/user";
import { formatAvatarUrl } from "@/utils/common";
import {
  startConversation,
  chatStream,
  regenerateStream,
  trimConversationAfter,
  getHistoryConversation,
  getMyConversationIDList,
  deleteHistoryConversation,
} from "@/api/ai/chart";
import { ArrowDownIcon, CheckCircleIcon } from "tdesign-icons-vue-next";
import dayjs from "dayjs";
import {
  fetchSSE,
  formatHistoryConversation,
  getDefaultAssistantChart,
  buildChartWhenInputEnter,
  RoleEnum,
} from "./config";
import type { IChartItem } from "./config";

/** 传递的参数 */
const props = defineProps<{
  /** 默认高度 */
  height?: string;
  /** 默认会话ID */
  defaultConversationId?: string;
  /** 默认搜索内容 */
  defaultInputValue?: string
  /** 是否只读 */
  readable?: boolean;
  /** layout 形式 */
  layout?: "single" | "both";
}>();

/** 人员信息 */
const userStore = useUserStore();
const userAvatar = formatAvatarUrl(userStore.getUser.avatar);
const username = userStore.getUser.nickname;

const operationBtn = computed(() => {
  if (props.readable) {
    return [];
  } else {
    return ["replay", "copy"];
  }
});

/** 初始化信息 */
const initInfo = ref<{
  initConversation: boolean;
}>({
  initConversation: false,
});

/** SSE fecth请求控制 */
const fetchCancel = ref<{
  controller: AbortController | null;
}>({
  controller: null,
});

const loading = ref(false);
// 流式数据加载中
const isStreamLoad = ref(false);

/**
 * @desc 聊天组件实例
 */
const chatRef = ref<any>(null);
/** 【聊天列表内容】【操作】滚动到底部 */
const backBottom = () => {
  chatRef?.value?.scrollToBottom({ behavior: "smooth" });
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
const chatList = ref<IChartItem[]>([getDefaultAssistantChart(username)]);

const conversationId = ref<string>("");

/**
 * @function
 * @desc 清空历史回话消息
 */
const clearConfirm = function () {
  if (conversationId.value) {
    deleteHistoryConversation(conversationId.value)
      .then(() => {
        chatList.value = [];
        initDefaultConversation();
      })
      .catch((error) => {
        console.error("删除会话失败:", error);
      });
  } else {
    chatList.value = [];
    initDefaultConversation();
  }
};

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
};

/**
 * @function
 * @desc 对AI的回答做操作
 */
const handleOperation = async function (type, itemIndex: number) {
  if (type === "replay") {
    /** AI重新作答 */
    if (isStreamLoad.value) return;
    /** 删除本地和远程多余的会话记录 */
    const keepCount = chatList.value.length - itemIndex - 1;
    await trimConversationAfter(conversationId.value, keepCount);
    if (itemIndex > 0) {
      chatList.value.splice(0, itemIndex);
    }

    const target = chatList.value[0];
    if (!target) return;
    target.content = "";
    target.reasoning = "";

    /** 重新回答内容 */
    const preChat = chatList.value[1];
    regenerateAnswer(0, preChat?.content);
  }
};

/**
 * @function
 * @desc 获取SSE数据
 */
const getSSEData = async (content: string) => {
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
        console.log("获取成功， 数据内容为：", result.data.delta);
        if (result.type === "delta" && result.data) {
          const { delta } = result.data;
          if (delta.reasoning_content) {
            lastItem.reasoning += delta.reasoning_content;
          }
          if (delta.content) {
            lastItem.content += delta.content;
          }
        }
      },
      complete(isOk, msg) {
        if (!isOk) {
          lastItem.role = RoleEnum.error;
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

/**
 * @function
 * @desc 重新让AI回答问题
 */
const regenerateAnswer = async (chartIndex: number, content?: string) => {
  loading.value = true;
  isStreamLoad.value = true;
  const chartItem = chatList.value[chartIndex];
  const controller = new AbortController();
  fetchCancel.value = { controller };
  await fetchSSE(
    () => regenerateStream({ conversationId: conversationId.value, content }, controller),
    {
      success(result) {
        loading.value = false;
        if (result.type === "delta" && result.data) {
          const { delta } = result.data;
          if (delta.reasoning_content) {
            chartItem.reasoning += delta.reasoning_content;
          }
          if (delta.content) {
            chartItem.content += delta.content;
          }
        }
      },
      complete(isOk, msg) {
        if (!isOk) {
          chartItem.role = RoleEnum.error;
          chartItem.content = msg;
          chartItem.reasoning = msg;
        }
        chartItem.duration = 0;
        isStreamLoad.value = false;
        loading.value = false;
      },
    }
  );
};

/**
 * @function
 * @desc 点击enter键，发送消息
 */
const inputEnter = function (inputValue: any) {
  if (isStreamLoad.value) {
    return;
  }
  if (!inputValue) return;

  const msgList: any[] = buildChartWhenInputEnter(inputValue, {
    userAvatar,
  });

  chatList.value.unshift(...msgList);
  getSSEData(inputValue);

  /** 每一次输入，都需要滑动到底部 */
  nextTick(() => {
    backBottom();
  });
};

/**
 * @function
 * @desc 获取回话ID
 */
const buildConversationID = async () => {
  initInfo.value.initConversation = true;
  conversationId.value = await startConversation().finally(() => {
    initInfo.value.initConversation = false;
  });
};

/**
 * @function
 * @desc 初始默认会话
 */
const initDefaultConversation = () => {
  chatList.value = [getDefaultAssistantChart(username)];
  buildConversationID();
};

/**
 * @function
 * @desc 获取历史会话记录
 */
const loadHistoryChart = (id: string) => {
  initInfo.value.initConversation = true;
  getHistoryConversation(id)
    .then((res) => {
      if (Array.isArray(res)) {
        conversationId.value = id;
        if (res.length > 0) {
          chatList.value = formatHistoryConversation(res, { userAvatar, username });
        } else {
          // 如果没有数据的话就填充一个
          chatList.value = [getDefaultAssistantChart(username)];
        }
      } else {
        /** 无数据，则默认创建一个会话id */
        initDefaultConversation();
      }
    })
    .catch(() => {
      /** 报错，则默认创建一个会话id */
      initDefaultConversation();
    })
    .finally(() => {
      initInfo.value.initConversation = false;
    });
};

/**
 * @function
 * @desc 初始化
 */
const initData = () => {
  if (props.defaultConversationId) {
    /** 加载【默认指定】会话 */
    loadHistoryChart(props.defaultConversationId);
  } else if (props.defaultInputValue) {
    /** 加载输入内容 */
    buildConversationID();
    inputEnter(props.defaultInputValue);
  } else {
    /** 加载【】最新会话 */
    getMyConversationIDList()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          loadHistoryChart(res[0]);
        } else {
          initDefaultConversation();
        }
      })
      .catch(() => {
        initDefaultConversation();
      });
  }
};

onMounted(() => {
  initData();
});
</script>
<script lang="ts">
export default { name: "AIChartCore" };
</script>
<style lang="scss" scoped>
@import url("./index.scss");
</style>
