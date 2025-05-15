<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processDefinitionKeyList="[]"
      category=""
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/components/BpmnAuditListPage/index.vue';
</script>