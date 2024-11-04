<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
    >
      <el-form-item label="企业名:" prop="companyName">
        <el-input 
          v-model="formData.companyName"
          placeholder="请输入"
          clearable
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="来源:" prop="source">
        <el-select
            v-model="formData.source"
            clearable
            placeholder="请选择"
            @change="handleSourceChange"
          >
            <el-option
              v-for="item in sourceOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
      </el-form-item>

      <el-form-item label="顺序:" prop="sortOrder">
        <el-input-number 
          v-model="formData.sortOrder" 
          :min="0"
          placeholder="请输入"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item label="企业完整中文名:" prop="companyFullNameCn">
        <el-input 
          v-model="formData.companyFullNameCn"
          placeholder="请输入"
          clearable
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="企业完整英文名:" prop="companyFullNameEn">
        <el-input 
          v-model="formData.companyFullNameEn"
          placeholder="请输入"
          clearable
          maxlength="100"
          show-word-limit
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
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/metric/entity/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  sourceOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  sortOrder: [{  required: true, message: '请输入', trigger: 'blur' }],
  source: [{  required: true, message: '请选择', trigger: 'blur' }],
  // companyFullNameCn: [{  required: true, message: '请输入', trigger: 'blur' }],
  // companyFullNameEn: [{  required: true, message: '请输入', trigger: 'blur' }],
  companyName: [{  required: true, message: '请选择', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'source', 'companyFullNameCn', 'companyFullNameEn', 'companyName', 'sortOrder',
        ])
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
    const fields = formData.value;

    const useApiFunc = props.action === 'edit' ? apis.updateEntity({
      ...fields,
      id: props.record?.id,
    }) : apis.createEntity({
      ...fields,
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
</script>
<script lang="ts">
export default { name: 'EntityFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>