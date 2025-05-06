<template>
  <div class="bpmnAuthDetailBox">
    <div class="bpmnAuthDetailBox-left" v-if="processInstance">
      <template v-if="processDefinitionKeyEnum.BusinessAudit === queryInfo.processDefinitionKey">
        <!-- 报价单 -->
        <PriceAuditDetailView 
          :processInstance="processInstance"
        />
      </template>

      <template v-if="processDefinitionKeyEnum.ContractAudit === queryInfo.processDefinitionKey">
        <!-- 报价合同 -->
        <ContractAuditDetailView 
          :processInstance="processInstance"
        />
      </template>

      <template v-if="processDefinitionKeyEnum.EntrustAudit === queryInfo.processDefinitionKey">
        <!-- 委托单 -->
        <EntrustAuditDetail 
          :processInstance="processInstance"
        />
      </template>
    </div>

    <div class="bpmnAuthDetailBox-right">
      <slot></slot>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { processDefinitionKeyEnum } from '@/components/BpmnAuditListPage/config';
import PriceAuditDetailView from '@/views/PriceQuote/BpmnAuditDetail/index.vue';
import ContractAuditDetailView from '@/views/Contract/BpmnAuditDetail/index.vue';
import EntrustAuditDetail from '@/views/Entrust/BpmnAuditDetail/index.vue';

/** 传递的参数 */
const props = defineProps<{
  queryInfo: {
    id: string
    taskId: string
    processDefinitionKey: processDefinitionKeyEnum | ''
  }
  /** 流程实例 */
  processInstance: any
  skpiUrl?: string
}>();
</script>
<script lang="ts">
export default { name: 'BpmnAuditDetailView' };
</script> 
<style lang="scss" scoped>
  @import './index.scss';
</style>

