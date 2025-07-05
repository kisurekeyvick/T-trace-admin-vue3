<template>
  <div class="ContractAuditDetailView">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>检测委托合同详情</span>
        </div>
      </template>

      <div class="card-content" v-if="businessKey">
        <ContractFormPage 
          :title="''"
          :businessKey="businessKey"
        />
      </div>
    </el-card>
  </div>
</template>
<script lang="ts" setup>
import ContractFormPage from '@/views/Contract/ContractFormPage/index.vue';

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
  debugger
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
