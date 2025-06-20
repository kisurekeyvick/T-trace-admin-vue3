<template>
  <el-result icon="info" :title="title || '提示'">
    <template #icon>
      <el-icon :size="50"><Tools /></el-icon>
    </template>
    
    <template #sub-title>
      <template v-if="subTitle">
        <p>{{ subTitle }}</p>
      </template>
      <template v-else>
        <p>暂未开放，敬请期待...</p>
      </template>
    </template>
    <template #extra>
      <!-- <el-button type="primary">Back</el-button> -->
    </template>

    <slot></slot>
  </el-result>
</template>
<script lang="ts" setup>
import { Tools } from '@element-plus/icons-vue'

// 定义属性
const props = defineProps<{
  title: string
  subTitle: string
}>();


</script>
<script lang="ts">
export default { name: 'Result' };
</script>