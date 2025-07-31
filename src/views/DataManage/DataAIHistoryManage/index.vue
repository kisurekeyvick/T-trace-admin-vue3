<template>
  <ContentWrap>
    <div class="DataAIHistoryManage" v-loading="loading">
      <DevelopingResult />

      <el-button type="primary" @click="handleOneClickDeleteAll">一键清空全部会话记录</el-button>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { clearAllConversation } from "@/api/ai/chart";
import DevelopingResult from '@/components/DevelopingResult/index.vue';

const message = useMessage();

const loading = ref<boolean>(false);

/**
 * @function
 * @desc 一键清空全部会话记录
 */
const handleOneClickDeleteAll = () => {
  loading.value = true;
  clearAllConversation().then((res) => {
    if (res) {
      message.success('清空成功！');
    }
  }).finally(() => {
    loading.value = false;
  });
}
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
