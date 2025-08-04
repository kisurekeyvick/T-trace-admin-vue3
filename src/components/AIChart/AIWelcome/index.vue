<template>
  <ContentWrap
    class="AIWelcomeContainer"
  >
    <template v-if="inputValueRef">
      <AIChartCore 
        :height="height"
        :defaultInputValue="inputValueRef"
        layout="both" 
      >
        <template #back>
          <div 
            class="backIconBox"
            @click="handleBack"
          >
            <el-tooltip
              effect="dark"
              content="返回AI会话首页"
              placement="left"
            >
              <i class="iconfont icon-back" :style="{ fontSize: `24px` }"></i>
            </el-tooltip>
          </div>
        </template>
      </AIChartCore>
    </template>
    <template v-else>
      <div class="AIWelcome">
        <slot name="welcome"></slot>

        <div class="AIWelcome-msgList">
          <template v-for="(questionItem, index) in questionList" :key="index">
            <div 
              class="msgItem"
              @click="handleSelectQuestion(questionItem)"
            >
              <i 
                class="iconfont icon-AI-question3" 
                :style="{ fontSize: `24px` }"
              ></i>
              <div class="msgItem-content">{{ questionItem }}</div>
            </div>
          </template>
        </div>
      </div>

      <t-chat-input @send="inputEnter" />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { AIChartCore } from "@/components/AIChart/index";

/** 传递的参数 */
const props = defineProps<{
  /** 默认高度 */
  height?: string;
}>();

/** 问题列表 */
const questionList = ref<string[]>(
  [
    '用印申请：帮我发布一条用印申请',
    '报价申请：帮我查找审核未通过的报价申请',
    '其他：请描述一下本系统的功能有哪些？'
  ]
);

const inputValueRef = ref<string>('');

/**
 * @function
 * @desc 点击enter键，发送消息
 */
const inputEnter = (inputValue: string) => {
  inputValueRef.value = inputValue;
}

/**
 * @function
 * @desc 选择提问
 */
const handleSelectQuestion = (inputValue: string) => {
  inputValueRef.value = inputValue;
}

/**
 * @function
 * @desc 返回AI会话首页
 */
const handleBack = () => {
  inputValueRef.value = '';
}

</script>
<script lang="ts">
export default { name: "AIWelcome" };
</script>
<style lang="scss" scoped>
@import url("./index.scss");
</style>