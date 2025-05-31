<template>
  <div class="ContractReviewForm">
    <p class="ContractReviewForm-title" v-if="title">
      {{ title }}
    </p>

    <div class="basic-form">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRule"
        :label-width="110"
        :disabled="readable"
      >
        <div class="baseData">
          <el-row :gutter="24">
            <el-col :span="24" class="baseDataCol first">
              <el-form-item label="项目名称:" prop="projectName">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.projectName }}</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.projectName" 
                    placeholder="请输入" 
                    class="!w-240px" 
                    clearable 
                  />
                </template>
                <!-- <template v-if="contractRef">
                  <el-tag 
                    class="elTagTaskItem"
                    type="success"
                    closable
                    @close="handleContractAction('clear')"
                  >{{ contractRef?.businessName }}</el-tag>
                </template>

                <el-button 
                  class="elTagTaskItem-editBtn"
                  type="primary" 
                  plain
                  size="small"
                  :icon="EditPen"  
                  circle
                  @click="handleContractAction('choose')"
                /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="项目编号:" prop="projectCode">
                <!-- {{ contractRef?.businessno }} -->
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.projectCode }}</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.projectCode" 
                    placeholder="请输入" 
                    class="!w-240px" 
                    clearable 
                  />
                </template>
                
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="合同编号:" prop="contractNo">
                <!-- {{ contractRef?.no }} -->
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.contractNo }}</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.contractNo" 
                    placeholder="请输入" 
                    class="!w-240px" 
                    clearable 
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="计划开展时间:" prop="planStartTime">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.planStartTime }}</span>
                </template>
                <template v-else>
                  <el-date-picker
                    v-model="formData.planStartTime"
                    placeholder="选择日期"
                    type="date"
                    class="!w-240px"
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="评审时间:" prop="reviewTime">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.reviewTime }}</span>
                </template>
                <template v-else>
                  <el-date-picker
                    v-model="formData.reviewTime"
                    placeholder="选择日期"
                    type="date"
                    class="!w-240px"
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="24" class="baseDataCol textarea">
              <el-form-item label="备注:" prop="remark">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.remark }}</span>
                </template>
                <template v-else>
                  <el-input 
                    :rows="5"
                    type="textarea"
                    v-model="formData.remark"
                    placeholder="请输入" clearable label=''
                    :maxlength="75"
                    show-word-limit
                  />
                </template>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <template v-if="canShowProcessOpinionForm">
          <ProcessOpinionForm
            ref="processOpinionFormRef"
            :processInfo="processInfo"
          />
        </template>
      </el-form>

      <template v-if="chooseContractProps.show">
        <ContractChooseDialog 
          :title="chooseContractProps.title"
          :choosedContract="chooseContractProps.choosedContract"
          @close="handleContractAction('close')"
          @complete="handleCompleteChooseContract"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import { Plus, EditPen, Edit } from '@element-plus/icons-vue';
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import ProcessOpinionForm from '@/views/Contract/ContractReviewFormPage/components/ProcessOpinionForm/index.vue';
import type { IFormData } from './config';
import { getInitFormData } from './config';
import { formUpdateEnum } from '@/views/Contract/ContractReviewFormPage/config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view' | 'audit' | 'auditFinish'
  processInfo: any
}>();

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  projectName: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  projectCode: [{  required: true, message: '请输入项目编号', trigger: 'blur' }],
  contractNo: [{  required: true, message: '请输入合同编号', trigger: 'blur' }],
  planStartTime: [{  required: true, message: '请选择计划开展时间', trigger: 'blur' }],
  reviewTime: [{  required: true, message: '请选择评审时间', trigger: 'blur' }],
});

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

/** 流程表单实例 */
const processOpinionFormRef = ref<any>(null);

/** 是否展示部门评审信息 */
const canShowProcessOpinionForm = computed(() => {
  const visibleBlock = props.processInfo.visibleBlock;
  const { market, field, lab, composite } = visibleBlock;
  return market || field || lab || composite;
})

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

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  return new Promise((resolve) => {
    formRef.value?.validate().then( async () => {
      const payload = {
        ...formData,
      };

      if (props?.processInfo?.businessKey) {
        /** 如果是提交bpmn表单数据 */
        const processFormData = await processOpinionFormRef.value.onGetFormData();
        Object.assign(payload, processFormData);
      }
      
      resolve(payload);
    });
  })
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async ({
  source, action, bpmnFormData, updateField
}: {
  source: any;
  action: formUpdateEnum,
  bpmnFormData: any
  updateField: string
}) => {
  Object.assign(formData, {
    ...pick(source, [
      'projectName', 'projectCode', 'contractNo',
      'planStartTime', 'reviewTime', 'remark'
    ])
  });

  if (
    action === formUpdateEnum.bpmnFormSubmitUpdate ||
    action === formUpdateEnum.bpmnFormMountedUpdate ||
    action === formUpdateEnum.bpmnProcessFinish
  ) {
    processOpinionFormRef.value.updateBpmnFormData({
      bpmnFormData, action, updateField
    });


    /** 如果是bpmn流程的回显 */
    // Object.assign(formData, {
    //   ...bpmnFormData,
    // });
  }
}

/**
 * @function
 * @desc 表单重置
 */
const onResetFormData = () => {
  formRef.value?.resetFields();
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData,
  'onResetFormData': onResetFormData
})
</script>
<script lang="ts">
export default { name: 'ContractReviewForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>