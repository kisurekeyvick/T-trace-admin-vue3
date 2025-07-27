<template>
  <div class="EntrustPreview">
    <DevelopingResult />

    <div class="footer">
      <template v-if="action !== 'view'">
        <el-button type="primary" class="big-btn" @click="handleAudit('audit')">发起审批</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import DevelopingResult from '@/components/DevelopingResult/index.vue';

const message = useMessage();

/** emit事件 */
const emit = defineEmits(['audit']);

/** 传递的参数 */
const props = defineProps<{
  entrustRecord: any
  factorMethodList: any[]
  measurePointsList: any[]
  action: 'add' | 'edit' | 'view'
}>();

const handleAudit = () => {
  emit('audit');
}
</script>
<script lang="ts">
export default { name: 'EntrustPreview' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>