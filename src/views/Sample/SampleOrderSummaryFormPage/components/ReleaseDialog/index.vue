<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <template v-if="action === 'deleteAll'">
      <el-alert 
        class="subTitle" 
        title="警告：该操作会删除所有采样单信息，如需单独删除某张采样单，请点击采样单头部的“删除”按钮。" 
        type="warning" show-icon :closable="false" />
    </template>
    <template v-else-if="action === 'deleteTemp'">
      <el-alert 
        class="subTitle" 
        title="警告：该操作会删除当前采样模版。" 
        type="warning" show-icon :closable="false" />
    </template>
    <template v-else-if="action === 'deleteTableItem'">
      <el-alert 
        class="subTitle" 
        title="警告：该操作会释放当前测点。" 
        type="warning" show-icon :closable="false" />
    </template>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="90px"
      v-loading="formProps.loading"
    >
      <el-form-item label="释放备注:" prop="releaseRemark">
        <el-input 
          v-model="formData.releaseRemark"
          :rows="5"
          type="textarea"
          clearable
          placeholder="请输入释放备注"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/sample/order/index';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  title: string
  params: any
  action: string
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<{ releaseRemark: string }>({ releaseRemark: '' });
const formRule = reactive<FormRules<any>>({
  releaseRemark: [{  required: true, message: '请输入释放备注', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    if (props.action === 'deleteAll') {
      /** 删除采样单汇总项 */
      apis.deleteSampleOrderSummaryItem({
        ...formData,
        ...props.params
      }).then((res) => {
        if (res) {
          message.success('释放成功');
          emit('complete', formData);
        }
      });
    } else if (props.action === 'deleteTemp') {
      /** 释放采样单数据 */
      apis.deleteSampleTempDataBySummaryItem({
        ...formData,
        ...props.params
      }).then((res) => {
        if (res) {
          message.success('释放成功');
          emit('complete', formData);
        }
      });
    } else if (props.action === 'deleteTableItem') {
      /** 释放采样单样品数据 */
      apis.deleteSampleDataBySummaryItem({
        ...formData,
        ...props.params
      }).then((res) => {
        if (res) {
          message.success('释放成功');
          emit('complete', formData);
        }
      });
    }
  });
}

</script>
<script lang="ts">
export default { name: 'ReleaseDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>