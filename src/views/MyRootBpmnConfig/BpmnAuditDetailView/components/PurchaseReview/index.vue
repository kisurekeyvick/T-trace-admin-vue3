<template>
  <div class="ContractAuditDetailView">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>采购合同详情</span>
        </div>
      </template>

      <div class="card-content">
        <PurchaseFormPage 
          :title="''"
          :businessKey="processInstance.businessKey"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import PurchaseFormPage from '@/views/Contract/PurchaseFormPage/index.vue';

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  processInstance: any
}>();

</script>
<script lang="ts">
export default { name: 'PurchaseBpmnAuditDetail' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
