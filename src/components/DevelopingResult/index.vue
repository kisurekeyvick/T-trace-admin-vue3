<template>
  <el-result icon="info" title="提示">
    <template #icon>
      <el-icon :size="50"><Tools /></el-icon>
    </template>
    <template #sub-title>
      <p>我们正在研发中...敬请期待...</p>
    </template>
    <template #extra>
      <!-- <el-button type="primary">Back</el-button> -->
    </template>
  </el-result>
</template>
<script lang="ts" setup>
import { Tools } from '@element-plus/icons-vue'
</script>
<script lang="ts">
export default { name: 'DevelopingResult' };
</script>