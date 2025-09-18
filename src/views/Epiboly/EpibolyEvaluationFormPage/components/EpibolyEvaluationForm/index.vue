<template>
  <div class="EpibolyEvaluationForm">
    <p class="EpibolyEvaluationForm-title" v-if="title">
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
            <el-col :span="8" >
              <el-form-item label="分包项目:" required>
                <template v-if="readable">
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
                </template>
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
                      <!-- 送检人 -->
                      <span class="formItemInputTxtBox">
                        <template v-if="readable">
                          {{ tableFormItem?.sendInspectUser?.name }}
                        </template>
                        <template v-else>
                          <template v-if="tableFormItem.sendInspectUser">
                            <el-tag 
                              class="elTagTaskItem"
                              type="success"
                              closable
                              @close="handleInspectUserAction('clear', tableFormItem)"
                            >{{ tableFormItem?.sendInspectUser?.name }}</el-tag>
                          </template>

                          <el-button 
                            class="elTagTaskItem-editBtn"
                            type="primary" 
                            plain
                            size="small"
                            :icon="EditPen"  
                            circle
                            @click="handleInspectUserAction('choose', {
                              tableFormItem, index: trIndex
                            })"
                          />
                        </template>
                      </span>
                      <!-- 送检日期 -->
                      <span class="formItemInputTxtBox">
                        <el-date-picker
                          v-model="tableFormItem.submitDate"
                          type="date"
                          placeholder="请选择"
                        />
                      </span>
                      <!-- 分包项目 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.project"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 分包报告编号 -->
                      <span class="formItemInputTxtBox">
                        <el-input
                          class="formItemInputTxt"
                          v-model="tableFormItem.reportNo"
                          size="small"
                          :readonly="readable"
                        />
                      </span>
                      <!-- 报告日期 -->
                      <span class="formItemInputTxtBox">
                        <el-date-picker
                          v-model="tableFormItem.reportDate"
                          type="date"
                          placeholder="请选择"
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

    <template v-if="chooseInspectUserProps.show">
      <ChooseUserDialog 
        :title="chooseInspectUserProps.title"
        :choosedPerson="chooseInspectUserProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleInspectUserAction('close')"
        @complete="handleCompleteChooseInspectUser"
      />
    </template>

    <template v-if="chooseCustomerProps.show">
      <ChooseCustomerDialog 
        :title="chooseCustomerProps.title"
        :canAddCustomer="true"
        :choosedCustomer="chooseCustomerProps.choosedCustomer"
        @close="handleCustomerAction('close')"
        @complete="handleCompleteChooseCustomer"
      />
    </template>

    <template v-if="chooseApplyEpibolyProps.show">
      <ChooseApplyEpibolyDialog 
        :title="chooseApplyEpibolyProps.title"
        :choosedApply="chooseApplyEpibolyProps.choosedApply"
        :multiple="true"
        :query="{status: 30}"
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
              <el-form-item label="验收意见:" prop="opinion">
                <el-input 
                  :rows="5"
                  type="textarea"
                  v-model="formData.opinion"
                  placeholder="请输入验收意见" 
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
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import ChooseApplyEpibolyDialog from '@/views/Epiboly/ApplyEpibolyManage/components/ChooseApplyEpibolyDialog/index.vue';
import { formUpdateEnum } from '@/views/Epiboly/EpibolyEvaluationFormPage/config';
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

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({});

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/** 评审表单 */
const reviewOpinionFormRef = ref<FormInstance>();
const reviewOpinionFormData = reactive<any>({
  opinion: ''
});
const reviewOpinionFormRule = reactive<FormRules<any>>({
  opinion: [{  required: true, message: '请输入验收意见', trigger: 'blur' }],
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

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['样品编号', '送检人', '送检日期', '分包项目', '分包报告编号', '报告日期'],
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
    /** 清空选择的客户 */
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

/** 选择送检人弹窗 */
const chooseInspectUserProps = ref<{
  show: boolean
  title: string
  record: any
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  record: null,
  choosedPerson: [],
}); 

/**
 * @function
 * @desc 针对选择送检人的操作
 */
const handleInspectUserAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的送检人 */
    record.sendInspectUser = null;
  } else if (action === 'choose') {
    /** 选择送检人 */
    const { tableFormItem } = record;
    chooseInspectUserProps.value = {
      show: true,
      title: '送检人选择',
      record: cloneDeep(record),
      choosedPerson: tableFormItem.sendInspectUser ? [cloneDeep(tableFormItem.sendInspectUser)] : []
    };
  } else if (action === 'close') {
    /** 关闭选择送检人 */
    chooseInspectUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成送检人选择
 */
const handleCompleteChooseInspectUser = (choosedUserValue) => {
  handleInspectUserAction('close');

  if (chooseInspectUserProps.value.record) {
    const { index } = chooseInspectUserProps.value.record;
    const choosedUser = choosedUserValue[0];
    tableData.value.formList[index].sendInspectUser = {
      ...pick(choosedUser, ['nickname', 'id']),
      name: choosedUser.nickname
    };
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

    /**  */
    const { applicationDetail } = applyEpibolyRef.value;
    const list = applicationDetail.map((item: any) => {
      const { no } = item;
      const buildData = buildTrData();
      return {
        ...buildData,
        no,
      }
    });
    const oldList = tableData.value.formList;
    oldList.unshift(...list);
    tableData.value.formList = cloneDeep(oldList);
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
      
      const result = buildFormDataForRequest({
        formData, 
        formList: tableData.value.formList,
        customerRef: customerRef.value,
        applyEpibolyRef: applyEpibolyRef.value,
        userInfo: userStore.getUser
      });
      resolve(result);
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
    nextCustomerRef, nextApplyEpibolyRef
  } = buildFormDataByResponse(source);

  Object.assign(formData, { ...nextFormData });
  tableData.value.formList = nextTableDataList;
  customerRef.value = nextCustomerRef;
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
export default { name: 'EpibolyEvaluationForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>