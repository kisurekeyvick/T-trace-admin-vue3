<template>
  <div class="ContractAuditDetailView">
    <el-card class="elCard">
      <template #header>
        <div class="card-header">
          <span>合同评审详情</span>
        </div>
      </template>

      <div class="card-content" v-if="businessKey">
        <ContractReviewFormPage 
          :title="''"
          :processDetail="processDetail"
          :businessKey="businessKey"
          :processFinish="processFinish"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import ContractReviewFormPage from '@/views/Contract/ContractReviewFormPage/index.vue';

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  processDetail: any
  processFinish: boolean
}>();

/**
 * @desc 列表页某一项的id
 */
const businessKey = ref<string>('')

const updateBussinessKey = () => {
  businessKey.value = props.processDetail?.processInstance?.businessKey;
}

onMounted(() => {
  updateBussinessKey();
})
</script>
<script lang="ts">
export default { name: 'ContractReviewBpmnAuditDetail' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
