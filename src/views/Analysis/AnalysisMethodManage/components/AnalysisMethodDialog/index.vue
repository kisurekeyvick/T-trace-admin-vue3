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
      label-width="110px"
      v-loading="formProps.loading"
    >
      <el-form-item label="分析方法:" prop="name">
        <div class="">
          <template v-if="methodInfo">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handlerMethodAction('clear')"
            >{{ methodInfo?.name }}</el-tag>
          </template>

          <el-button 
            class="detectionFactorsBox-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handlerMethodAction('choose')"
          />
        </div>
      </el-form-item>

      <el-form-item label="检测因子:" prop="name">
        <div>
          <template v-if="detectionFactorRef">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleDetectionFactorAction('clear')"
            >{{ detectionFactorRef.name }}</el-tag>
          </template>

          <el-button 
            class="detectionFactorsBox-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleDetectionFactorAction('choose')"
          />
        </div>
      </el-form-item>
    </el-form>

    <template v-if="detectionFactorDialogProps.show">
      <DetectionFactorChoose 
        :title="detectionFactorDialogProps.title"
        :choosedFactor="detectionFactorDialogProps.choosedFactor"
        @close="handleDetectionFactorAction('close')"
        @complete="handleCompleteDetectionFactorDialog"
      />
    </template>

    <template v-if="methodChooseProps.show">
      <DetectionMethodChoose 
        :title="methodChooseProps.title"
        :choosedMethod="methodChooseProps.choosedMethod"
        @close="handlerMethodAction('close')"
        @complete="handleCompleteMethodChoose"
      />
    </template>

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
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import * as apis from '@/api/analysis/analysisMethod/index';
import DetectionMethodChoose from '@/views/DataManage/DetectionMethodManage/components/DetectionMethodChoose/index.vue';
import DetectionFactorChoose from '@/views/DataManage/DetectionFactorListManage/components/DetectionFactorChoose/index.vue';
import { cloneDeep, omit, pick } from 'lodash-es';
import type { IFormData } from './config';
import { getInitFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  boolOptions: any[]
}>();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入分析方法名称', trigger: 'blur' }], 
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 因子选择，弹窗 */
const detectionFactorRef = ref<any>(null);
const detectionFactorDialogProps = ref<{
  show: boolean
  title: string
  choosedFactor: null,
}>({
  show: false,
  title: '',
  choosedFactor: null,
});

/** 方法选择，弹窗 */
const methodInfo = ref<any>(null);
const methodChooseProps = ref<{
  show: boolean
  title: string
  choosedMethod: any,
}>({
  show: false,
  title: '',
  choosedMethod: null,
});

watch(() => props.record, (record) => {
    if (record && props.action === 'edit') {
      //@ts-ignore
      formData.value = {
        ...record
      };
    }
}, { immediate: true })

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 针对方法的操作
 */
const handlerMethodAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的方法 */
    methodInfo.value = null;
  } else if (action === 'choose') {
    /** 选择方法 */
    methodChooseProps.value = {
      show: true,
      title: '方法选择',
      choosedMethod: cloneDeep(methodInfo.value)
    };
  } else if (action === 'close') {
    /** 关闭选择方法 */
    methodChooseProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成方法选择
 */
const handleCompleteMethodChoose = (selectMethod) => {
  handlerMethodAction('close');
  if (selectMethod) {
    methodInfo.value = cloneDeep(selectMethod);
  }
}

/**
 * @function
 * @desc 针对因子的操作
 */
const handleDetectionFactorAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的因子 */
    detectionFactorRef.value = null;
  } else if (action === 'choose') {
    /** 选择因子 */
    detectionFactorDialogProps.value = {
      show: true,
      title: '因子选择',
      choosedFactor: cloneDeep(detectionFactorRef.value)
    };
  } else if (action === 'close') {
    /** 关闭因子方法 */
    detectionFactorDialogProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成因子选择
 */
const handleCompleteDetectionFactorDialog = (selectFactor) => {
  handleDetectionFactorAction('close');
  if (selectFactor) {
    detectionFactorRef.value = selectFactor;
  }
}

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

    const useApiFunc = props.action === 'edit' ? apis.updateDetectionMethod({
      id: props.record?.id,
      ...formData.value,
    }) : apis.createDetectionMethod({
      ...formData.value,
    });

    useApiFunc.then(res => {
      if (res) {
        message.success('保存成功');

        emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  })
}

</script>
<script lang="ts">
export default { name: 'AnalysisMethodDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>