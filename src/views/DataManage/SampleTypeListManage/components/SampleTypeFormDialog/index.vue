<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="650"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="80px"
      v-loading="formProps.loading"
    >
      <template v-if="parentInfo?.name">
        <el-form-item label-width="80px" label="一级分类:">
          <span>{{ parentInfo?.name }}</span>
        </el-form-item>
      </template>

      <el-form-item label="种类:" prop="name">
        <el-input 
          v-model="formData.name"
          clearable
          placeholder="请输入种类名称"
        />
      </el-form-item>

      <el-form-item label="默认频次:" prop="frequency">
        <el-input-number 
          v-model="formData.frequency" 
          placeholder="请输入默认频次"
          controls-position="right" 
          :min="0"
          class="!w-200px" 
        />
      </el-form-item>

      <el-form-item label="权重:" prop="sort">
        <el-input-number 
          v-model="formData.sort" 
          placeholder="请输入权重"
          controls-position="right" 
          :min="0"
          class="!w-200px" 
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
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import * as apis from '@/api/data/sampleType/index';
import { pick, omit } from 'lodash-es';
import type { IFormData } from './config';
import { getInitFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  parentInfo: {
    id: number
    layer: number
    name: string
  }
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入种类名称', trigger: 'blur' }], 
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
    if (record && props.action === 'edit') {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'remark', 'sort', 'frequency'
        ])
      };
    }
}, { immediate: true })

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

    formProps.value.loading = true;

    const otherPayload = {};
    if (props.action === 'edit') {
      /** 编辑状态 */
      if (props.parentInfo) {
        /** 编辑的是子集分类 */
        Object.assign(otherPayload, {
          /** 父级分类 */
          parentId: props.parentInfo.id,
          /** 根级分类 */
          sampleTypeId: props.parentInfo.id,
        });
      } else {
        /** 编辑的是根级分类 */
        Object.assign(otherPayload, {
          sampleTypeId: 0,
          parentId: 0
        });
      }
    } else if (props.action === 'add') {
      /** 新增状态 */
      if (props?.parentInfo?.id) {
        /** 增加的是子集分类（二级分类） */
        Object.assign(otherPayload, {
          /** 父级分类 */
          parentId: props.parentInfo.id,
          /** 根级分类 */
          sampleTypeId: props.parentInfo.id,
        });
      } else {
        /** 增加的是根级分类 */
        Object.assign(otherPayload, {
          sampleTypeId: 0,
          parentId: 0
        });
      }
    }

    const useApiFunc = props.action === 'edit' ? apis.updateSampleType({
      id: props.record?.id,
      ...formData.value,
      ...otherPayload
    }) : apis.createSampleType({
      ...formData.value,
      ...otherPayload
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
  })
}
</script>
<script lang="ts">
export default { name: 'SampleTypeFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>