<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processDefinitionKeyList="[]"
      category=""
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
</script>