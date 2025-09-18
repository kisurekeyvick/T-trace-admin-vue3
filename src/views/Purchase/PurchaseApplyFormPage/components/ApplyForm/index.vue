<template>
  <div
    class="ApplyForm" 
    :class="[
      inBpmnView ? 'inBpmnView' : 'baseForm'
    ]"
  >
    <p class="ApplyForm-title" v-if="title">
      {{ title }}
    </p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          :disabled="readable"
          label-width="120px"
        >
          <!-- <el-form-item label="委托单位:" required>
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
          </el-form-item> -->
          <el-form-item label="物资类型" prop="materialType">
            <el-select 
              v-model="formData.materialType" 
              placeholder="请选择物资类型"
              clearable
              class="!w-240px"
            >
              <el-option
                v-for="dict in materialTypeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="申请事由" prop="applyReason">
            <el-input 
              v-model="formData.applyReason" 
              placeholder="请输入申请事由" 
              :rows="5"
              type="textarea"
              clearable
              maxlength="300"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="期望交付时间" prop="expectedDeliveryTime">
            <el-date-picker
              v-model="formData.expectedDeliveryTime"
              placeholder="选择期望交付时间"
              type="date"
              class="!w-240px"
            />
          </el-form-item>

          <el-divider content-position="left">
            采购明细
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
                    <!-- 名称 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.name"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 型号/规格/浓度 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.specification"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 数量 -->
                    <span class="formItemInputNumberBox">
                      <el-input-number
                        class="formItemInputNumber"
                        v-model="tableFormItem.number"
                        :min="1"
                        controls-position="right"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 单位 -->
                    <span class="formItemInputSelect">
                      <!-- tableFormItem.units -->
                      <el-select 
                        v-model="tableFormItem.units" 
                        placeholder="请选择单位"
                        clearable
                        filterable
                        allow-create
                        default-first-option
                        :reserve-keyword="false"
                        :readonly="readable"
                      >
                        <el-option
                          v-for="dict in getStrDictOptions(DICT_TYPE.Purchase_Units)"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
                    </span>
                    <!-- 备注 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.remark"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 提交人 -->
                    <!-- <span class="formItemInputTxtBox">
                      <template v-if="readable">
                        {{ tableFormItem?.submitUser?.name }}
                      </template>
                      <template v-else>
                        <template v-if="tableFormItem.submitUser">
                          <el-tag 
                            class="elTagTaskItem"
                            type="success"
                            closable
                            @close="handleSubmitUserAction('clear', tableFormItem)"
                          >{{ tableFormItem?.submitUser?.name }}</el-tag>
                        </template>

                        <el-button 
                          class="elTagTaskItem-editBtn"
                          type="primary" 
                          plain
                          size="small"
                          :icon="EditPen"  
                          circle
                          @click="handleSubmitUserAction('choose', {
                            tableFormItem, index: trIndex
                          })"
                        />
                      </template>
                    </span> -->
                    <!-- 申请日期 -->
                    <!-- <span class="formItemInputTxtBox">
                      <el-date-picker
                        v-model="tableFormItem.applyTime"
                        type="date"
                        placeholder="请选择"
                        :readonly="readable"
                      />
                    </span> -->
                    <!-- 供货方 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.vendor"
                        size="small"
                        :readonly="readable"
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

          <!-- <el-form-item label="附件" prop="fileInfo">
            <BussinessUploadFile
              v-model="formData.fileInfo"
              :fileType="['pdf']"
              :limit="1"
              :fileSize="50"
            />
          </el-form-item> -->
          <el-form-item label="备注" prop="remark">
            <el-input 
              v-model="formData.remark" 
              placeholder="请输入备注" 
              :rows="5"
              type="textarea"
              clearable
              maxlength="300"
              show-word-limit
            />
          </el-form-item>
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

    <template v-if="chooseSubmitUserProps.show">
      <ChooseUserDialog 
        :title="chooseSubmitUserProps.title"
        :choosedPerson="chooseSubmitUserProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleSubmitUserAction('close')"
        @complete="handleCompleteSubmitUserUser"
      />
    </template>
  </div>
</template>
<script setup lang="ts">
import { type FormInstance, type FormRules } from 'element-plus';
import { useUserStore } from '@/store/modules/user';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import { BussinessUploadFile } from '@/components/UploadFile';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { formUpdateEnum } from '@/views/Purchase/PurchaseApplyFormPage/config';
import { buildInitFormListData, buildTrData, getInitFormData, 
  buildFormDataForRequest, getUserInfo, buildFormDataByResponse } from './config';
import type { IFormData } from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
}>()

const message = useMessage();
const userStore = useUserStore();

/** 当前的Tab */
const activeTab = ref('baseDetail')

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRules = reactive({
  materialType: [{ required: true, message: '请选择物资类型', trigger: 'blur' }],
  expectedDeliveryTime: [{ required: true, message: '请选择期望交付时间', trigger: 'blur' }],
  applyReason: [{ required: true, message: '请输入申请事由', trigger: 'blur' }],
  // fileInfo: [{ required: true, message: '请上传附件', trigger: 'blur' }],
});


/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/** 物资类型 */
const materialTypeOptions = ref<any>(getStrDictOptions(DICT_TYPE.Purchase_Material_Type));

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  // tableHead: ['名称', '型号/规格/浓度', '数量', '备注', '提交人', '申请日期', '供货方'],
  tableHead: ['名称', '型号/规格/浓度', '数量', '单位','备注', '供货方'],
  formList: buildInitFormListData()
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

/** 选择提交人弹窗 */
const chooseSubmitUserProps = ref<{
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
 * @desc 针对选择提交人的操作
 */
const handleSubmitUserAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的提交人 */
    record.submitUser = null;
  } else if (action === 'choose') {
    /** 选择提交人 */
    const { tableFormItem } = record;
    chooseSubmitUserProps.value = {
      show: true,
      title: '提交人选择',
      record: cloneDeep(record),
      choosedPerson: tableFormItem.submitUser ? [cloneDeep(tableFormItem.submitUser)] : []
    };
  } else if (action === 'close') {
    /** 关闭选择提交人 */
    chooseSubmitUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成提交人选择
 */
const handleCompleteSubmitUserUser = (choosedUserValue) => {
  handleSubmitUserAction('close');

  if (chooseSubmitUserProps.value.record) {
    const { index } = chooseSubmitUserProps.value.record;
    const choosedUser = choosedUserValue[0];
    tableData.value.formList[index].submitUser = {
      ...pick(choosedUser, ['nickname', 'id']),
      name: choosedUser.nickname
    };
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
 const onGetFormData = async () => {
  return new Promise((resolve, reject) => {
    formRef?.value?.validate().then( async (res) => {
      const userInfo = await getUserInfo();
      const result = buildFormDataForRequest({
        formData,
        formList: tableData.value.formList,
        userInfo,
        customerRef: customerRef.value
      })

      resolve(result);
    })
  });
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
})=> {
  const { nextFormData, nextTableDataList } = buildFormDataByResponse(source);
  Object.assign(formData, { ...nextFormData });
  tableData.value.formList = nextTableDataList;

  nextTick(() => {
    const { processInstanceId } = source;
    loadBpmnTasks(processInstanceId);
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})
</script>
<script lang="ts">
export default { name: 'ApplyForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>