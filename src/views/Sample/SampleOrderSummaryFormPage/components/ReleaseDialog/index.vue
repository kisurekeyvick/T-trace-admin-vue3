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
      <el-form-item label="释放备注:" prop="remark">
        <el-input 
          v-model="formData.remark"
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
const formData = reactive<{ remark: string }>({ remark: '' });
const formRule = reactive<FormRules<any>>({
  remark: [{  required: true, message: '请输入释放备注', trigger: 'blur' }],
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

    message.success('提交成功');
    emit('complete', formData);

    // apis.sampleOrderRemark({
    //   ...(props.params || {}),
    //   ...formData
    // }).then((res) => {
    //   if (res) {
    //     message.success('提交成功');
    //     emit('complete', formData);
    //   }
    // });
  });
}

</script>
<script lang="ts">
export default { name: 'ReleaseDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>