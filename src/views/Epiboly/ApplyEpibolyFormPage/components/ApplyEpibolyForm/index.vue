<template>
  <div class="ApplyEpibolyForm">
    <p class="ApplyEpibolyForm-title" v-if="title">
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
              <el-form-item label="项目名称:" prop="name">
                <el-input
                  v-model="formData.name"
                  placeholder="请输入项目名称"
                  clearable
                />
              </el-form-item>
            </el-col>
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
                      <!-- 样品编号 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.no"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 样品名称 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.name"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 样品数量 -->
                      <span class="formItemInputNumberBox">
                        <el-input-number
                          class="formItemInputNumber"
                          v-model="tableFormItem.count"
                          :min="1"
                          controls-position="right"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 采样/送样日期 dateTime -->
                      <span class="formItemInputTxtBox">
                        <el-date-picker
                          v-model="tableFormItem.date"
                          type="date"
                          placeholder="请选择"
                        />
                      </span>
                      <!-- 总价格(元) price -->
                      <span class="formItemInputNumberBox">
                        <el-input-number
                          class="formItemInputNumber"
                          v-model="tableFormItem.price"
                          :min="1"
                          controls-position="right"
                          size="small"
                          :readonly="readable"
                          @change="formItemPriceChange"
                        />
                      </span>
                      <!-- 分包项目 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.epibolyName"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 分包方名称 empibolyProvider -->
                      <span class="formItemInputTxtBox">
                        <template v-if="readable">
                          {{ tableFormItem?.empibolyProvider?.name }}
                        </template>
                        <template v-else>
                          <template v-if="tableFormItem?.empibolyProvider?.name">
                            <el-tag 
                              class="elTagTaskItem"
                              type="success"
                              closable
                              @close="handleSupplierAction('clear', tableFormItem)"
                            >{{ tableFormItem?.empibolyProvider?.name }}</el-tag>
                          </template>

                          <el-button 
                            class="elTagTaskItem-editBtn"
                            type="primary" 
                            plain
                            size="small"
                            :icon="EditPen"  
                            circle
                            @click="handleSupplierAction('choose', {
                              tableFormItem, index: trIndex
                            })"
                          />
                        </template>
                        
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

            <el-col :span="24">
              <el-form-item label="分包理由:" prop="reason">
                <el-input 
                  v-model="formData.reason" 
                  placeholder="请输入"
                  clearable
                  type="textarea"
                  :rows="5"
                />
              </el-form-item>
            </el-col>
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

    <template v-if="chooseSupplierProps.show">
      <ChooseEpibolyProviderDialog 
        :title="chooseSupplierProps.title"
        :choosedCustomer="chooseSupplierProps.chooseSupplier"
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
import { useUserStore } from '@/store/modules/user'
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
import { getUserProfile } from '@/api/system/user/profile';
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import ChooseEpibolyProviderDialog from '@/views/Epiboly/EpibolyProviderListManage/components/ChooseEpibolyProviderDialog/index.vue'; 
import { formUpdateEnum } from '@/views/Epiboly/ApplyEpibolyFormPage/config';
import { buildTrData, buildInitFormListData, getInitFormData,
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

/** 当前登录人的信息 */
const loginUserInfo = ref<any>(null);

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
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

/** 当前选择的委托单位 */
const customerRef = ref<any>(null);
/** 选择委托单位弹窗 */
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
});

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

/** 当前选择的分包商 */
/** 选择分包商弹窗 */
const chooseSupplierProps = ref<{
  show: boolean
  title: string
  chooseSupplier: any,
  record: any
}>({
  show: false,
  title: '',
  chooseSupplier: null,
  record: null,
});

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['样品编号', '样品名称', '样品数量', '采样/送样日期', '总价格(元)', '分包项目', '分包方名称'],
  formList: buildInitFormListData()
});

const reviewOpinion = computed(() => {
  return props?.processInfo?.visibleBlock?.reviewOpinion;
})

/**
 * @function
 * @desc 针对选择客户的操作
 */
const handleCustomerAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    customerRef.value = null;
  } else if (action === 'choose') {
    /** 选择的客户 */
    chooseCustomerProps.value = {
      show: true,
      title: '委托单位选择',
      choosedCustomer: cloneDeep(customerRef.value)
    };
  } else if (action === 'close') {
    /** 关闭选择客户 */
    chooseCustomerProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成客户选择
 */
const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleCustomerAction('close');
  customerRef.value = choosedCustomerValue;
}

/**
 * @function
 * @desc 针对选择分包商的操作
 */
const handleSupplierAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的分包商 */
    record.empibolyProvider = null;
  } else if (action === 'choose') {
    /** 清空选择的分包商 */
    const { tableFormItem } = record;
    chooseSupplierProps.value = {
      show: true,
      title: '分包商选择',
      record: cloneDeep(record),
      chooseSupplier: tableFormItem ? cloneDeep(tableFormItem.empibolyProvider) : null
    };
  } else if (action === 'close') {
    /** 关闭选择分包商 */
    chooseSupplierProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成分包商选择
 */
const handleCompleteChooseSupplier = (chooseSupplierValue: any) => {
  handleSupplierAction('close');
  
  if (chooseSupplierProps.value.record) {
    const { index } = chooseSupplierProps.value.record;
    tableData.value.formList[index].empibolyProvider = {
      ...pick(chooseSupplierValue, ['name', 'id'])
    };
  }
}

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
        resolve({
          ...reviewOpinionFormData,
          loginUserInfo: loginUserInfo.value
        });
      });
    })
  } else {
    return new Promise( async (resolve, reject) => {
      if (!customerRef.value) {
        message.warning('请选择委托单位');
        reject();
        return;
      }

      if (!contractRef.value) {
        message.warning('请选择关联合同');
        reject();
        return;
      }

      formRef.value?.validate().then( async () => {
        const result = await buildFormDataForRequest({
          formData, 
          formList: tableData.value.formList,
          customerRef: customerRef.value,
          contractRef: contractRef.value,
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
 * @desc 重新计算价格
 */
const formItemPriceChange = debounce(() => {
  emit('change', tableData.value.formList);
}, 200);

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
    nextCustomerRef, nextContractRef
  } = buildFormDataByResponse(source);

  Object.assign(formData, { ...nextFormData });
  tableData.value.formList = nextTableDataList;
  contractRef.value = nextContractRef;
  customerRef.value = nextCustomerRef;

  nextTick(() => {
    const { processInstanceId } = source;
    loadBpmnTasks(processInstanceId);
    formItemPriceChange();
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData,
})

onMounted(() => {
  /** 加载当前登录人的信息 */
  getUserProfile().then(res => {
    if (res) {
      loginUserInfo.value = res;
    }
  });
})
</script>
<script lang="ts">
export default { name: 'ApplyEpibolyForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>