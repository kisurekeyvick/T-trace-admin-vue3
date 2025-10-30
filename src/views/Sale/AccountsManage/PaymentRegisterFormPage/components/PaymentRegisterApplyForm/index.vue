<template>
  <div
    class="RefundForm" 
    :class="[
      inBpmnView ? 'inBpmnView' : 'baseForm'
    ]"
  >
    <p class="RefundForm-title" v-if="title">
      {{ title }}
    </p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          :disabled="readable"
          label-width="120px"
          v-loading="formProps.loading"
        >
          <!-- 扫码枪关联 -->
          <template v-if="!readable">
            <el-form-item label="快速查询合同:" prop="scanContractStr">
              <el-input 
                v-model="formData.scanContractStr"
                placeholder="请扫描合同条码或输入合同编号"
                clearable
                class="!w-350px"
                @keyup.enter="handleScanContractSearch"
              >
                <template #append>
                     <el-button :icon="Search" @click="handleScanContractSearch" />
                </template>
              </el-input>
            </el-form-item>
          </template>

          <el-form-item label="关联合同:" required>
            <template v-if="readable">
              <span>{{ contractRef?.name }}</span>
            </template>
            <template v-else>
              <template v-if="contractRef">
                <el-tag 
                  class="elTagTaskItem"
                  type="success"
                  :closable="!readable"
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
            </template>
          </el-form-item>

          <template v-if="contractRef">
            <el-form-item label="合同编号:">
              <span>{{ contractRef.no }}</span>
            </el-form-item>
          </template>

          <template v-if="contractRef">
            <el-form-item label="客户名称:">
              <span>{{ contractRef.customerName }}</span>
            </el-form-item>
          </template>


          <template v-if="contractRef">
            <el-form-item label="合同金额(元):">
              <span>{{ contractRef.totalPrice }}</span>
            </el-form-item>
          </template>

          <!-- <el-form-item label="登记类型" prop="type">
            <el-select
              v-model="formData.type"
              placeholder="请选择状态"
              clearable
              class="!w-240px"
            >
              <el-option
                v-for="dict in getStrDictOptions(DICT_TYPE.Accounts_Payment_Register)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item> -->

          <el-form-item label="付款理由:" props="reason">
            <el-input
                type='textarea'
                :rows="4"
                placeholder="请输入付款理由"
                v-model="formData.reason"
              />
          </el-form-item>

          <el-form-item label="登记金额(元):" prop="amount">
            <el-input-number
              class="formItemInputNumber"
              v-model="formData.amount"
              :min="1"
              :step="0.01"
              :precision="2"
              controls-position="right"
            />
          </el-form-item>
          <!-- <el-form-item label="登记时间:" prop="date">
            <el-date-picker
              v-model="formData.date"
              type="datetime"
              placeholder="请选择时间"
              format="YYYY-MM-DD HH:mm:ss"
              date-format="YYYY/MM/DD ddd"
              time-format="A hh:mm:ss"
            />
          </el-form-item> -->
          <el-form-item label="备注:" props="remark">
            <el-input
                type='textarea'
                :rows="4"
                placeholder="请输入备注"
                v-model="formData.remark"
              />
          </el-form-item>
        </el-form>

        <slot name="FinanceForm"></slot>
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

    <template v-if="chooseContractProps.show">
      <ContractChooseDialog 
        :title="chooseContractProps.title"
        :choosedContract="chooseContractProps.choosedContract"
        :query="{status: 25}"
        @close="handleContractAction('close')"
        @complete="handleCompleteChooseContract"
      />
    </template>
  </div>
</template>
<script setup lang="ts">
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { BussinessUploadFile } from '@/components/UploadFile';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
/** 业务层 */
import dayjs from 'dayjs';
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import { Plus, EditPen, Search } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import * as ContractApis from '@/api/contract/contractList/index';
import * as InvoiceApis from '@/api/sale/invoice/index';

import { getInitFormData } from './config';
import type { IFormData } from './config';
import { setupScannerListener } from '@/utils/barcode-listener';

//扫码枪扫码监听取消函数
let removeBarCodeListener: (() => void) | undefined;


const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
}>()

/** 当前的Tab */
const activeTab = ref('baseDetail')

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

const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  type: [{  required: false, message: '请选择登记类型', trigger: 'blur' }],
  amount: [{  required: true, message: '请输入登记金额', trigger: 'blur' }],
  reason: [{  required: true, message: '请输入付款理由', trigger: 'blur' }], 
  remark: [{  required: true, message: '请输入备注', trigger: 'blur' }],
  // date: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
});
const formProps = ref<{ loading: boolean}>({ loading: false });

const formRef = ref<FormInstance>() // 表单 Ref

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/**
 * @function
 * @desc 加载关联合同信息
 */
const loadContractDetail = async (event: string) => {
  formProps.value.loading = true;

  try {
    // 并发请求合同详情和已开票金额
    const [contractRes, amountRes] = await Promise.all([
      ContractApis.getContractDetailByNo({ no: event }),
      InvoiceApis.getContractInvoicedAmount({ no: event })
    ]);

    if (contractRes) {
      contractRef.value = contractRes;
      contractRef.value.invoicedAmount = amountRes?.data ?? 0;
    } else {
      message.warning('找不到合同信息');
    }
  } catch (err: any) {
    message.warning(err?.message || '获取合同信息失败');
  } finally {
    formProps.value.loading = false;
  }
};

const handleScanContractSearch = () => {
  if (formData.value.scanContractStr) {
    loadContractDetail(formData.value.scanContractStr);
  }
};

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
 const onGetFormData = async () => {
  return new Promise((resolve, reject) => {
    if (!contractRef.value) {
      message.warning('请选择关联合同项目!');
      reject('');
      return;
    }

    formRef?.value?.validate().then(res => {
      const { id: contractId, customerId } = contractRef.value;
      const payload = {
        contractId,
        ...omit(formData.value, ['date']),
        // date: dayjs(formData.value.date).valueOf(),
        customerId,
      };

      resolve(payload);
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
const onInitFormData = async (resData: any) => {
  const { contractId, contractName, customerId, customerName,
    contractNo, contractBrief
  } = resData;

  formData.value = {
    ...pick(resData, ['amount', 'date', 'remark']),
    type:String(resData.type)
  };

  /** 更新选择的合同 */
  contractRef.value = {
    id: contractId,
    name: contractName,
    customerId,
    customerName,
    no: contractNo,
    totalPrice: contractBrief?.totalPrice
  };

  nextTick(() => {
    const { processInstanceId } = resData;
    loadBpmnTasks(processInstanceId);
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})


onActivated(() => {
  removeBarCodeListener = setupScannerListener((code) => {
    if (code) {
      console.log("扫码结果",code);
      loadContractDetail(code);
    }
  });
});

onDeactivated(() => {
  removeBarCodeListener?.();
});

onBeforeUnmount(() => {
  removeBarCodeListener?.();
});


</script>
<script lang="ts">
export default { name: 'PaymentRegisterApplyForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>