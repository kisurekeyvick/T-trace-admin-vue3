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
      <el-form-item label="指标代码:" prop="metricCode">
        <el-input 
          v-model="formData.metricCode"
          disabled
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="指标名称:" prop="metricName">
        <el-input 
          v-model="formData.metricName"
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
      <template v-if="formData.source">
        <el-form-item label="所属层级:" prop="categoryId">
          <el-select
            v-model="formData.categoryId"
            clearable
            placeholder="请选择"
            filterable
          >
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </template>
      <el-form-item label="数学单位:" prop="unit">
        <el-input 
          v-model="formData.unit"
          placeholder="请输入"
          clearable
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="顺序:" prop="sortOrder">
        <el-input-number 
          v-model="formData.sortOrder" 
          :min="0"
          placeholder="请输入"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="默认小数位数:" prop="defaultDecimalPlaces">
        <el-input-number 
          v-model="formData.defaultDecimalPlaces" 
          :min="0"
          placeholder="请输入"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="是否线路指标:" prop="isLine">
        <el-switch
          v-model="formData.isLine"
          active-text="是"
          inactive-text="否"
        />
      </el-form-item>
      <el-form-item label="是否推演指标:" prop="isDerived">
        <el-switch
          v-model="formData.isDerived"
          active-text="是"
          inactive-text="否"
        />
      </el-form-item>
      <el-form-item label="是否财务指标:" prop="isFinancial">
        <el-switch
          v-model="formData.isFinancial"
          active-text="是"
          inactive-text="否"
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
import * as categoryApis from '@/api/metric/category/index';
import * as apis from '@/api/metric/indicator/index';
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
  metricName: [{  required: true, message: '请输入', trigger: 'blur' }],
  unit: [{  required: true, message: '请输入', trigger: 'blur' }],
  categoryId: [{  required: true, message: '请选择', trigger: 'blur' }],
  defaultDecimalPlaces: [{  required: true, message: '请输入', trigger: 'blur' }]
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

const categoryOptions = ref<Array<{ label: string; value: string }>>([]);

/**
 * @function
 * @desc 来源发生改变，加载分类列表数据
 */
const handleSourceChange = (source) => {
  loadCategoryList(source);
}

/**
 * @function
 * @desc 加载分类列表
 */
const loadCategoryList = (source: string) => {
  categoryApis.getCategoryList({ source }).then(res => {
    categoryOptions.value = res.map(item => ({
      label: item.name,
      value: item.id
    }));
  })
}

watch(() => props.record, (record) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'metricCode',
          'metricName', 'source', 'unit', 'sortOrder',
          'defaultDecimalPlaces', 'isLine', 'isDerived',
          'isFinancial', 'categoryId'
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

    const category = categoryOptions.value.find(item => item.value === fields['categoryId']);
    const useApiFunc = props.action === 'edit' ? apis.updateIndicator({
      ...fields,
      id: props.record?.id,
      categoryName: category?.label,
      metricCode: props.record.metricCode
    }) : apis.createIndicator({
      ...omit(fields, ['metricCode']),
      categoryName: category?.label,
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
  if (props.action === 'add') {
    const data = getInitFormData();
    loadCategoryList(data.source!);
  } else if (props.record.source) {
    const data = getInitFormData();
    loadCategoryList(props.record.source || data.source!);
  }
})
</script>
<script lang="ts">
export default { name: 'IndicatorFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>