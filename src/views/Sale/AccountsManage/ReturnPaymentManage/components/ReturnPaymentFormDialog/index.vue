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
      <el-form-item label="关联合同项目:" required>
        <template v-if="contractRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleContractAction('clear')"
          >{{ contractRef?.name }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleContractAction('choose')"
        />
      </el-form-item>
      <el-form-item label="回款金额(元):" prop="price">
        <el-input-number
          class="formItemInputNumber"
          v-model="formData.price"
          :min="1"
          controls-position="right"
        />
      </el-form-item>
      <el-form-item label="备注:">
        <el-input
            type='textarea'
            :rows="4"
            v-model="formData.remark"
          />
      </el-form-item>
    </el-form>

    <template v-if="chooseContractProps.show">
      <ContractChooseDialog 
        :title="chooseContractProps.title"
        :choosedContract="chooseContractProps.choosedContract"
        @close="handleContractAction('close')"
        @complete="handleCompleteChooseContract"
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
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import { Plus, EditPen } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep } from 'lodash-es';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit' | 'view'
  title: string
}>();

/** 选择合同 */
const contractRef = ref<any>(null); 
const chooseContractProps = ref<{
  show: boolean
  title: string
  choosedContract: any,
}>({
  show: false,
  title: '',
  choosedContract: null,
});

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  price: [{  required: true, message: '请输入金额', trigger: 'blur' }], 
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
 * @desc 针对选择关联的操作
 */
 const handleContractAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清除选择的合同 */
    contractRef.value = null;
  } else if (action === 'choose') {
    /** 开始选择合同 */
    chooseContractProps.value = {
      show: true,
      title: '合同选择',
      choosedContract: contractRef.value || null
    };
  } else if (action === 'close') {
    /** 取消选择合同 */
    chooseContractProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择合同
 */
const handleCompleteChooseContract = async(contractInfo) => {
  handleContractAction('close');
  if (contractInfo) {
    console.log('contractInfo', contractInfo)
    contractRef.value = cloneDeep(contractInfo);
  }
}

watch(() => props.record, (record) => {
    if (record && record.id) {
      
    }
}, { immediate: true })

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  if (!contractRef.value) {
    message.warning('请选择关联合同项目!');
    return;
  }

  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    message.success('保存成功');
    emit('complete');
  })
}
</script>
<script lang="ts">
export default { name: 'ReturnPaymentFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>