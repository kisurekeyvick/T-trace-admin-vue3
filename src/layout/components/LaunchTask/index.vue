<template>
    <el-tooltip
        class="box-item"
        effect="dark"
        content="发起任务"
        placement="left-start"
      >
      <div class="launch-task" @click="launchTask">
        <el-icon><Promotion /></el-icon>
      </div>
    </el-tooltip>
</template>
<script lang="ts" setup>
import { Promotion } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const launchTask = () => {
  router.push('/task/launchTask')
}
</script>
<style lang="scss" scoped>
.launch-task {
  position: fixed;
  right: 0px;
  bottom: 200px;
  background-color: #409eff;
  border-radius: 6px 0 0 6px;
  width: 40px;
  height: 40px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  cursor: pointer;
}
</style>