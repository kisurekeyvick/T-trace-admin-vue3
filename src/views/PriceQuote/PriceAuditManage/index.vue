<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processOptions="processOptions"
      :defaultCategory="defaultCategory"
      :showAdvancedFilter="false"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum, BpmnProcessGroupEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import type { IProcessOption } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

const processOptions = ref<Array<IProcessOption>>([
  // { label: '报价审批', value: BpmnProcessDefinitionKeyEnum.pricingReview },
]);

const defaultCategory = ref<any>(BpmnProcessGroupEnum.business);
</script>