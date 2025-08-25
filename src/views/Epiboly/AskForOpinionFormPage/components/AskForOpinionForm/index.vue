<template>
  <div class="AskForOpinionForm">
    <p class="AskForOpinionForm-title" v-if="title">
      {{ title }}
    </p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          :label-width="100"
          :disabled="readable"
        >
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="委托单位:" required>
                <template v-if="readable">
                  <span class="formBorderBottom">{{ customerRef?.name }}</span>
                </template>
                <template v-else>
                  <div class="">
                    <template v-if="customerRef">
                      <el-tag 
                        class="elTagTaskItem"
                        type="success"
                        closable
                        @close="handleCustomerAction('clear')"
                      >{{ customerRef?.name }}</el-tag>
                    </template>

                    <el-button 
                      class="elTagTaskItem-editBtn"
                      type="primary" 
                      plain
                      size="small"
                      :icon="EditPen"  
                      circle
                      @click="handleCustomerAction('choose')"
                    />
                  </div>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="关联合同:" required>
                <template v-if="readable">
                  <span class="formBorderBottom">{{ contractRef?.name }}</span>
                </template>
                <template v-else>
                  <div class="">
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
                  </div>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="8" >
              <el-form-item label="分包项目:" prop="project">
                <el-input 
                  v-model="formData.project"
                  placeholder="请输入"
                  clearable
                />
                <!-- <template v-if="readable">
                  <span class="formBorderBottom">{{ applyEpibolyRef?.name }}</span>
                </template>
                <template v-else>
                  <div class="">
                    <template v-if="applyEpibolyRef">
                      <el-tag 
                        class="elTagTaskItem"
                        type="success"
                        closable
                        @close="handleApplyEpibolyAction('clear')"
                      >{{ applyEpibolyRef?.name }}</el-tag>
                    </template>

                    <el-button 
                      class="elTagTaskItem-editBtn"
                      type="primary" 
                      plain
                      size="small"
                      :icon="EditPen"  
                      circle
                      @click="handleApplyEpibolyAction('choose')"
                    />
                  </div>
                </template> -->
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="分包方:" required>
                <template v-if="readable">
                  <span class="formBorderBottom">{{ empibolyProviderRef?.name }}</span>
                </template>
                <template v-else>
                  <template v-if="empibolyProviderRef">
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      closable
                      @close="handleSupplierAction('clear')"
                    >{{ empibolyProviderRef?.name }}</el-tag>
                  </template>

                  <el-button 
                    class="elTagTaskItem-editBtn"
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handleSupplierAction('choose')"
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="分包方资质:" prop="qualification">
                <el-input 
                  v-model="formData.qualification"
                  placeholder="请输入"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-divider content-position="left">
              列表项
            </el-divider>

            <div class="tableListBox">
              <div class="table-body">
                <div class="tableHead">
                  <template v-for="(head, index) in tableData.tableHead" :key="index">
                    <span
                      :class="[
                        index === 1 ? 'secondTh' : '',
                        index === 2 ? 'thirdTh' : '',
                      ]">{{ head }}</span>
                  </template>
                </div>
                <div class="tableBody">
                  <template 
                    v-for="(tableFormItem, trIndex) in tableData.formList" 
                    :key="tableFormItem.key"
                  >
                    <div class="tableBody-item">
                      <!-- 项目名称 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.name"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 方法名称及来源 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.methodAndSource"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 是否有能力 -->
                      <span class="formItemInputTxtBox">
                        <el-switch
                          v-model="tableFormItem.enable"
                          :disabled="readable"
                          inline-prompt
                          active-text="有能力"
                          inactive-text="无能力"
                        />
                      </span>

                      <div 
                        class="tableBody-operation"
                        v-if="!readable"
                      >
                        <template v-if="tableData.formList.length > 1">
                          <el-tooltip
                            effect="dark"
                            content="删除当前一行"
                            placement="top-start"
                          >
                            <el-button
                              type="danger" size="small" :icon="Delete" circle 
                              @click="handleDeleteRow({
                                type: 'tr',
                                index: trIndex
                              })"
                            />
                          </el-tooltip>
                        </template>
                        <el-tooltip
                          effect="dark"
                          content="向下添加一行"
                          placement="top-start"
                        >
                          <el-button
                            type="success" size="small" :icon="Plus" circle 
                            @click="handleAddRow({
                              type: 'tr',
                              index: trIndex
                            })"
                          />
                        </el-tooltip>
                      </div>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </el-row>
        </el-form>
      </el-tab-pane>
      <template v-if="action === 'view' && !inBpmnView">
        <el-tab-pane label="审批记录" name="bpmnRecord">
          <el-scrollbar>
            <ProcessInstanceTaskList
              ref="processInstanceTaskListRef"
            />
          </el-scrollbar>
        </el-tab-pane>
      </template>
    </el-tabs>

    <template v-if="chooseCustomerProps.show">
      <ChooseCustomerDialog 
        :title="chooseCustomerProps.title"
        :canAddCustomer="true"
        :choosedCustomer="chooseCustomerProps.choosedCustomer"
        @close="handleCustomerAction('close')"
        @complete="handleCompleteChooseCustomer"
      />
    </template>

    <template v-if="chooseEmpibolyProviderProps.show">
      <ChooseEpibolyProviderDialog 
        :title="chooseEmpibolyProviderProps.title"
        :choosedCustomer="chooseEmpibolyProviderProps.chooseSupplier"
        :canAdd="true"
        @close="handleSupplierAction('close')"
        @complete="handleCompleteChooseSupplier"
      />
    </template>

    <template v-if="chooseContractProps.show">
      <ContractChooseDialog 
        :title="chooseContractProps.title"
        :choosedContract="chooseContractProps.choosedContract"
        :query="{status: 25}"
        @close="handleContractAction('close')"
        @complete="handleCompleteChooseContract"
      />
    </template>

    <template v-if="chooseApplyEpibolyProps.show">
      <ChooseApplyEpibolyDialog 
        :title="chooseApplyEpibolyProps.title"
        :choosedApply="chooseApplyEpibolyProps.choosedApply"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        @close="handleApplyEpibolyAction('close')"
        @complete="handleCompleteChooseApplyEpiboly"
      />
    </template>

    <!-- <div class="basic-form">
      <template v-if="reviewOpinion.show">
        <el-form
          ref="reviewOpinionFormRef"
          :model="reviewOpinionFormData"
          :rules="reviewOpinionFormRule"
          :label-width="100"
          :disabled="readable"
        >
          <el-row :gutter="24" >
            <el-col :span="24">
              <el-form-item label="评审意见:" prop="opinion">
                <el-input 
                  :rows="5"
                  type="textarea"
                  v-model="formData.opinion"
                  placeholder="请输入评审意见" 
                  :disabled="reviewOpinion.disable"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>
    </div> -->
  </div>
</template>
<script lang="ts" setup>
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { useUserStore } from '@/store/modules/user';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import ChooseEpibolyProviderDialog from '@/views/Epiboly/EpibolyProviderListManage/components/ChooseEpibolyProviderDialog/index.vue'; 
import ChooseApplyEpibolyDialog from '@/views/Epiboly/ApplyEpibolyManage/components/ChooseApplyEpibolyDialog/index.vue';
import { formUpdateEnum } from '@/views/Epiboly/AskForOpinionFormPage/config';
import { getInitFormData, buildInitFormListData, buildTrData,
  buildFormDataByResponse, buildFormDataForRequest
} from './config';
import type { IFormData } from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
  processInfo: any
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const message = useMessage();
const userStore = useUserStore();

/** 当前的Tab */
const activeTab = ref('baseDetail')

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  // contractNo: [{  required: true, message: '请输入合同编号', trigger: 'blur' }],
  // contractName: [{  required: true, message: '请输入合同名称', trigger: 'blur' }],
  project: [{  required: true, message: '请输入分包项目', trigger: 'blur' }],
  qualification: [{  required: true, message: '请输入分包方资质', trigger: 'blur' }],
});

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/** 评审表单 */
const reviewOpinionFormRef = ref<FormInstance>();
const reviewOpinionFormData = reactive<any>({
  opinion: ''
});
const reviewOpinionFormRule = reactive<FormRules<any>>({
  opinion: [{  required: true, message: '请输入评审意见', trigger: 'blur' }],
});

/** 当前选择的委托方 */
const customerRef = ref<any>(null);
/** 选择委托方弹窗 */
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
});

/**
 * @function
 * @desc 针对选择委托方的操作
 */
 const handleCustomerAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的委托方 */
    customerRef.value = null;
  } else if (action === 'choose') {
    /** 选择的委托方 */
    chooseCustomerProps.value = {
      show: true,
      title: '委托单位选择',
      choosedCustomer: cloneDeep(customerRef.value)
    };
  } else if (action === 'close') {
    /** 关闭选择委托方 */
    chooseCustomerProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成委托方选择
 */
const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleCustomerAction('close');
  customerRef.value = choosedCustomerValue;
}

/** 关联合同 */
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

/**
 * @function
 * @desc 选择关联合同的操作
 */
 const handleContractAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清除选择的合同 */
    contractRef.value = null;
  } else if (action === 'choose') {
    /** 开始选择合同 */
    chooseContractProps.value = {
      show: true,
      title: '关联合同选择',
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

/** 分包项选择 */
const applyEpibolyRef = ref<any>(null);
const chooseApplyEpibolyProps = ref<{
  show: boolean
  title: string
  choosedApply: any[],
}>({
  show: false,
  title: '',
  choosedApply: [],
}); 

/**
 * @function
 * @desc 针对分包申请记录的操作
 */
const handleApplyEpibolyAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的分包申请记录 */
    applyEpibolyRef.value = null;
  } else if (action === 'choose') {
    /** 清空选择的分包申请记录 */
    chooseApplyEpibolyProps.value = {
      show: true,
      title: '分包申请记录选择',
      choosedApply: applyEpibolyRef.value ? [cloneDeep(applyEpibolyRef.value)] : []
    };
  } else if (action === 'close') {
    /** 关闭选择分包申请记录 */
    chooseApplyEpibolyProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成分包申请选择
 */
const handleCompleteChooseApplyEpiboly = (choosedApplyValue) => {
  handleApplyEpibolyAction('close');
  if (Array.isArray(choosedApplyValue) && choosedApplyValue.length > 0) {
    applyEpibolyRef.value = choosedApplyValue[0];
  }
}


/** 选择分包商弹窗 */
const empibolyProviderRef = ref<any>(null);
const chooseEmpibolyProviderProps = ref<{
  show: boolean
  title: string
  chooseSupplier: any,
}>({
  show: false,
  title: '',
  chooseSupplier: null,
});

/**
 * @function
 * @desc 针对选择分包商的操作
 */
 const handleSupplierAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的分包商 */
    empibolyProviderRef.value = null;
  } else if (action === 'choose') {
    /** 清空选择的分包商 */
    chooseEmpibolyProviderProps.value = {
      show: true,
      title: '分包商选择',
      chooseSupplier: empibolyProviderRef.value ? cloneDeep(empibolyProviderRef.value) : null
    };
  } else if (action === 'close') {
    /** 关闭选择分包商 */
    chooseEmpibolyProviderProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成分包商选择
 */
const handleCompleteChooseSupplier = (chooseSupplierValue: any) => {
  handleSupplierAction('close');
  empibolyProviderRef.value = chooseSupplierValue;
}

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['项目名称', '方法名称及来源', '是否有能力分包'],
  formList: buildInitFormListData()
});

const reviewOpinion = computed(() => {
  return props?.processInfo?.visibleBlock?.reviewOpinion;
})

/**
 * @function
 * @desc 添加一行
 */
const handleAddRow = (payload: {
  type: 'td' | 'tr',
  index: number
}) => {
  const { index, type } = payload;
  const list = tableData.value.formList;
  if (type === 'tr') {
    list.splice(index + 1, 0, buildTrData());
  }
}

/**
 * @function
 * @desc 删除一行
 */
const handleDeleteRow = (payload: {
  type: 'td' | 'tr',
  index: number
}) => {
  const { index, type } = payload;
  const list = tableData.value.formList;
  if (type === 'tr' && list.length <= 1) {
    message.warning('不可删除');
    return;
  }

  list.splice(index, 1);
}

/**
 * @function
 * @desc 获取表单数据
 */
 const onGetFormData = (action: 'bpmnSave' | 'audit' | 'draft') => {
  if (action === 'bpmnSave') {
    return new Promise((resolve) => {
      formRef.value?.validate().then(() => {
        resolve(reviewOpinionFormData);
      });
    })
  } else {
    return new Promise((resolve, reject) => {
      if (!customerRef.value) {
        message.warning('请选择委托单位');
        reject();
        return;
      }

      if (!empibolyProviderRef.value) {
        message.warning('请选择分包方');
        reject();
        return;
      }

      if (!contractRef.value) {
        message.warning('请选择关联合同');
        reject();
        return;
      }

      formRef.value?.validate().then(() => {
        const result = buildFormDataForRequest({
          formData, 
          formList: tableData.value.formList,
          customerRef: customerRef.value,
          contractRef: contractRef.value,
          empibolyProviderRef: empibolyProviderRef.value,
          userInfo: userStore.getUser
        });
        resolve(result);
      });
    });
  }
}

const loadBpmnTasks = (id: string) => {
  if (processInstanceTaskListRef.value) {
    processInstanceTaskListRef.value.onLoadTasks(id);
  }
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
  const { 
    nextFormData, nextTableDataList,
    nextCustomerRef, nextEmpibolyProviderRef, nextContractRef,
    nextApplyEpibolyRef
  } = buildFormDataByResponse(source);
  
  Object.assign(formData, { ...nextFormData });
  tableData.value.formList = nextTableDataList;
  customerRef.value = nextCustomerRef;
  empibolyProviderRef.value = nextEmpibolyProviderRef;
  contractRef.value = nextContractRef;
  applyEpibolyRef.value = nextApplyEpibolyRef;

  nextTick(() => {
    const { processInstanceId } = source;
    loadBpmnTasks(processInstanceId);
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData,
})
</script>
<script lang="ts">
export default { name: 'AskForOpinionForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>