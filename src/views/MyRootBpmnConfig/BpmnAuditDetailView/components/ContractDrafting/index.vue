<template>
  <div class="ContractAuditDetailView">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>合同详情</span>
        </div>
      </template>

      <div class="card-content" v-if="businessKey">
        <ContractFormPage 
          :title="''"
          :bpmnAction="bpmnAction"
          :businessKey="businessKey"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import ContractFormPage from '@/views/Contract/ContractFormPage/index.vue';
import { BpmnProcessDefinitionKeyEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  processDetail: any
  processFinish: boolean
}>();

/**
 * @desc 列表页某一项的id
 */
const businessKey = ref<string>('');

/**
 * @desc 预览类型
 */
const bpmnAction = ref<'view' | 'alterationView'>('view');

const updateBussinessKey = () => {
  businessKey.value = props.processDetail?.processInstance?.businessKey;
  const processKey = props.processDetail.processDefinition.key;
  if (processKey === BpmnProcessDefinitionKeyEnum.contractHistory) {
    bpmnAction.value = 'alterationView';
  }
}

onMounted(() => {
  updateBussinessKey();
})
</script>
<script lang="ts">
export default { name: 'ContractAuditDetailView' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
