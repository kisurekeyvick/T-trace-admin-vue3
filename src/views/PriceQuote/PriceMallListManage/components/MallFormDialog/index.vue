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
      v-loading="formProps.loading"
      :label-width="140"
    >
      <el-form-item label="名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          clearable
          placeholder="请输入名称"
        />
      </el-form-item>
      <el-form-item label="关联检测因子:" prop="detectionFactor">
        <el-select
            v-model="formData.detectionFactor"
            :style="{ width: '150px' }"
          >
            <el-option
              v-for="item in detectionFactorOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
        </el-select>
      </el-form-item>
      <el-form-item label="价格(元):" prop="price">
        <el-input-number
          v-model="formData.price"
          :min="0"
          controls-position="right"
          placeholder="请输入价格"
        />
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
          placeholder="请输入备注"
          clearable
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
import * as apis from '@/api/quotedPrice/mallList/index';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { ElMessage } from 'element-plus';

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  typeOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入名称', trigger: 'blur' }],
  detectionFactor: [{  required: true, message: '请选择关联检测因子', trigger: 'blur' }],
  type: [{  required: true, message: '请选择因子套餐类型', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

const detectionFactorOptions = ref<any>([]);

/**
 * TODO:
 */
 watch(() => props.record, (record: any) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name',
        ]),
      };
    }
}, { immediate: true })

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const useApiFunc = props.action === 'edit' ? apis.updateMall({
      id: props.record?.id,
      ...formData.value,
    }) : apis.createMall({
      ...formData.value,
    });

    useApiFunc.then(res => {
      if (res) {
          ElMessage({
              message: '保存成功',
              type: 'success',
          });

          emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'MallFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>