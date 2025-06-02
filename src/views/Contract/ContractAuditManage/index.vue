<template>
  <div class="bpmnAuditBox">
    <BpmnAuditListPage 
      :processDefinitionKeyList="processDefinitionKeyList"
      category="contract"
    />
  </div>
</template>
<script lang="ts" setup>
import BpmnAuditListPage from '@/views/MyRootBpmnConfig/BpmnAuditListPage/index.vue';
import { BpmnProcessDefinitionKeyEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

/**
 * TODO: 不是没个人都拥有着3个模块的审核权限，需要通过代码权限判断是否存在着3个评审
 */
const processDefinitionKeyList = ref<Array<{
  label: string; value: any
}>>([
  { label: '合同起草', value: BpmnProcessDefinitionKeyEnum.contractDrafting },
  { label: '合同评审', value: BpmnProcessDefinitionKeyEnum.contractReview },
  { label: '采购合同起草', value: BpmnProcessDefinitionKeyEnum.purchaseDrafting },
]);
</script>