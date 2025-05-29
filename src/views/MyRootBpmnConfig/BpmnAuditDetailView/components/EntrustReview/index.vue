<template>
  <div class="EntrustAuditDetailView">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>委托单详情</span>
        </div>
      </template>

      <div class="card-content">
        <EntrustFormPage 
          :businessKey="processInstance.businessKey"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import EntrustFormPage from '@/views/Entrust/EntrustFormPage/index.vue';

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  processInstance: any
}>();

</script>
<script lang="ts">
export default { name: 'EntrustAuditDetailView' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
