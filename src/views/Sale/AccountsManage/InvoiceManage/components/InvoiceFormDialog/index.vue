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
      :disabled="disable"
      label-width="120px"
      v-loading="formProps.loading"
    >
      <!-- 扫码枪关联 -->
      <template v-if="disable">
        <el-form-item label="扫码查询合同:" prop="scanContractStr">
          <el-input 
            v-model="formData.scanContractStr"
            placeholder="请使用扫码枪进行关联合同"
            clearable
            class="!w-350px"
            @change="handleScanContractChange"
          >
            <template #append>
              <el-button :icon="Search" />
            </template>
          </el-input>
        </el-form-item>
      </template>
      <el-form-item label="关联合同:" required>
        <template v-if="contractRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            :closable="!disable"
            @close="handleContractAction('clear')"
          >{{ contractRef?.name }}</el-tag>
        </template>

        <template v-if="!disable">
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
        <el-form-item label="关联客户:">
          <span>{{ contractRef.customerName }}</span>
        </el-form-item>
      </template>

      <el-form-item label="开票金额(元):" prop="amount">
        <el-input-number
          class="formItemInputNumber"
          v-model="formData.amount"
          :min="1"
          :step="0.01"
          :precision="2"
          controls-position="right"
        />
      </el-form-item>
      <!-- <el-form-item label="开票时间:" prop="date">
        <el-date-picker
          v-model="formData.date"
          type="datetime"
          placeholder="请选择时间"
          format="YYYY-MM-DD HH:mm:ss"
          date-format="YYYY/MM/DD ddd"
          time-format="A hh:mm:ss"
        />
      </el-form-item> -->
      <el-form-item label="申请理由:" props="remark">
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
        :query="{status: 25}"
        @close="handleContractAction('close')"
        @complete="handleCompleteChooseContract"
      />
    </template>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">{{ disable ? '关闭' : '取消' }}</el-button>
        <template v-if="!disable">
          <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
        </template>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/sale/invoice/index';
import * as ContractApis from '@/api/contract/contractList/index';
import * as InvoiceApis from '@/api/sale/invoice/index';

import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import { Plus, EditPen, Search } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit' | 'view'
  title: string
}>();

const disable = props.action === 'view';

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
  amount: [{  required: true, message: '请输入开票金额', trigger: 'blur' }], 
  // date: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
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

const handleScanContractChange = debounce((event: any) => {
  if (event) {
    loadContractDetail(event);
  }
}, 500)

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
      const { contractId, contractName, customerId, customerName } = record;
      formData.value = {
        ...pick(record, ['amount', 'remark'])
      };
      /** 更新选择的合同 */
      contractRef.value = {
        id: contractId,
        name: contractName,
        customerId,
        customerName
      };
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

    const { id: contractId, customerId } = contractRef.value;
    const payload = {
      contractId,
      ...omit(formData.value, ['date']),
      // date: dayjs(formData.value.date).valueOf(),
      customerId,
    };

    const useApi = props.action === 'add' ? apis.createInvoice({
      ...payload
    }) : apis.updateInvoice({
      ...payload,
      id: props.record.id
    });

    useApi.then(res => {
      if (res) {
        message.success('保存成功');
        emit('complete');
      }
    });
  })
}
</script>
<script lang="ts">
export default { name: 'InvoiceFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>