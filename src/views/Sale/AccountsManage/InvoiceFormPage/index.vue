<template>
  <div class="InvoiceForm" v-loading="loading">
    <!-- 【市场部】【开票申请】 -->


    <!-- 【财务部】【开票登记】 -->

    <!-- 非bpmn流程下，才能展示 -->
    <div class="footer" v-if="!businessKey">
      <el-button @click="handleCancel" class="big-btn">{{ disable ? '返回' : '取消' }}</el-button>
      
      <template v-if="actionRef !== 'view'">
        <!-- 普通编辑 -->
        <el-button @click="handleSaveForm('audit')" class="big-btn" type="primary">提交</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
const handleSaveForm = (action: string) => {

}
</script>
<script lang="ts">
export default { name: 'InvoiceFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>