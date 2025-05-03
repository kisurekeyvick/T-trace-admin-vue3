<template>
  <div>
    <template v-if="processDefinitionKeyEnum.BusinessAudit === queryInfo.processDefinitionKey">
      <PriceAuditDetailView />
    </template>
  </div>
</template>
<script lang="ts" setup>
import { processDefinitionKeyEnum } from '@/components/BpmnAuditListPage/config';
import PriceAuditDetailView from '@/views/PriceQuote/BpmnAuditDetail/index.vue';

/** 传递的参数 */
const props = defineProps<{
  queryInfo: {
    id: string
    taskId: string
    processDefinitionKey: processDefinitionKeyEnum | ''
  }
  skpiUrl?: string
}>();

</script>
<script lang="ts">
export default { name: 'BpmnAuditDetailView' };
</script> 
<style lang="scss" scoped>

</style>
