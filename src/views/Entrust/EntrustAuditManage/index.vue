<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processOptions="[]"
      :defaultCategory="defaultCategory"
      :showAdvancedFilter="false"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum, BpmnProcessGroupEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import type { IProcessOption } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

const defaultCategory = ref<any>('');
</script>