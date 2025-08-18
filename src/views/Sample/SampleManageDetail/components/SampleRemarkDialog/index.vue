<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="60px"
      v-loading="formProps.loading"
    >
      <el-form-item label="备注:" prop="remark">
        <el-input 
          v-model="formData.remark"
          :rows="5"
          type="textarea"
          clearable
          placeholder="请输入采样备注"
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
  ids: number[]
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<{ remark: string }>({ remark: '' });
const formRule = reactive<FormRules<any>>({
  remark: [{  required: true, message: '请输入采样备注', trigger: 'blur' }],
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

    apis.sampleOrderRemark({
      ids: props.ids,
      ...formData
    }).then((res) => {
      if (res) {
        message.success('备注成功');
        emit('complete', formData);
      }
    });
  });
}

</script>
<script lang="ts">
export default { name: 'SampleRemarkDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>