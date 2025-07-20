<template>
  <div class="RefundForm">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :disabled="disable"
      label-width="120px"
    >
    
      <el-form-item label="发票编号:" prop="invoiceNo">
        <el-input
          v-model="formData.invoiceNo"
          placeholder="请输入发票编号"
          clearable
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item label="开票日期:" prop="date">
        <el-date-picker
          v-model="formData.date"
          type="date"
          placeholder="请选择开票日期"
          format="YYYY-MM-DD"
          date-format="YYYY/MM/DD ddd"
          :disabled-date="disableFutureDate"
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item label="开票人:" prop="invoiceIssuer">
        <el-input
          v-model="formData.invoiceIssuer"
          placeholder="请输入开票人"
          clearable
          disabled
          class="!w-300px"
        />
      </el-form-item>
      <el-form-item label="实际开票金额:" prop="amount">
        <el-input
          v-model="formData.amount"
          type="number"
          class="!w-300px"
          disabled
        />
        <span
          v-if="props.applyAmount !== undefined"
          style="margin-left: 10px; color: #888;"
        >
          （实际开票必须等于申请金额：{{ props.applyAmount }}）
        </span>
      </el-form-item>
    </el-form>

    <!-- 扫码提示 -->
    <el-alert
      title="提示：可以使用扫码枪扫描数电发票二维码，系统将自动识别发票信息并填写表单。"
      type="warning"
      v-show="!disable"
      show-icon
      :closable="false"
      class="mt-20 !w-700px"
    />

    <div class="dialog-footer" v-if="!disable">
      <el-button type="primary" @click="submit()">保存登记</el-button>  
      <el-button @click="resetForm">重置</el-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessageBox } from 'element-plus';
import { setupScannerListener } from '@/utils/barcode-listener';
import { useUserStoreWithOut } from '@/store/modules/user';

const props = defineProps<{
  action: 'edit' | 'view';
  applyAmount?: number;
}>();

const disable = props.action === 'view';
const userStore = useUserStoreWithOut();
const emit = defineEmits(['complete']);

const formRef = ref<FormInstance>();
const formData = ref<{
  invoiceNo: string;
  date: any;
  amount: number | undefined;
  invoiceIssuerId: number | undefined;
  invoiceIssuer: string;
}>({
  invoiceNo: '',
  date: undefined,
  amount: props.applyAmount,
  invoiceIssuerId: userStore.getUser.id,
  invoiceIssuer: userStore.getUser.nickname
});

const formRule = reactive<FormRules<any>>({
  invoiceNo: [{ required: true, message: '请输入发票编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择时间', trigger: 'blur' }],
  invoiceIssuer: [{ required: true, message: '请输入开票人', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入实际开票金额', trigger: 'blur' }],
});

/**
 * @desc 获取表单数据
 */
const onGetFormData = (): Promise<{
  invoiceNo: string;
  date: number;
  amount: number | undefined;
  invoiceIssuerId: number | undefined;
  invoiceIssuer: string;
}> => {
  return new Promise((resolve, reject) => {
    formRef?.value?.validate().then(() => {
      const { date, invoiceNo, amount, invoiceIssuerId, invoiceIssuer } = formData.value;
      resolve({
        invoiceNo,
        date: dayjs(date).valueOf(),
        amount,
        invoiceIssuerId,
        invoiceIssuer
      });
    });
  });
};

// 禁用晚于今天的日期
const disableFutureDate = (time: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 去掉时间部分，只保留日期
  return time.getTime() > today.getTime();
};


/**
 * @desc 初始化表单数据
 */
const onInitFormData = (resData: any) => {
  formData.value = {
    ...formData.value,
    ...resData,
    invoiceIssuerId: userStore.getUser.id,
    invoiceIssuer: userStore.getUser.nickname
  };
};

const resetForm = () => {
  formData.value = {
    invoiceNo: '',
    date: undefined,
    amount: props.applyAmount,
    invoiceIssuerId: userStore.getUser.id,
    invoiceIssuer: userStore.getUser.nickname
  };
  //同步清除校验提示
  formRef.value?.clearValidate();
};


const submit = async () => {
  const formDataValue = await onGetFormData();

  const formAmount = Number(parseFloat(String(formDataValue.amount)).toFixed(2));
  const applyAmount = Number(parseFloat(String(props.applyAmount || 0)).toFixed(2));

  if (props.applyAmount !== undefined && formAmount !== applyAmount) {
    ElMessage.warning(`当前发票金额（${formAmount}）与申请金额（${applyAmount}）不一致，无法提交，请核对后重试。`);
    return; // 直接阻止提交
  }

  emit('complete', formDataValue);
};


defineExpose({
  onGetFormData,
  onInitFormData
});

// 扫码监听注册与解绑
let removeBarCodeListener: (() => void) | undefined;

onMounted(() => {
  removeBarCodeListener = setupScannerListener(async (code) => {
    if (!code) return;

    console.log("扫码结果", code);
    const parts = code.split(',');

    if (parts.length >= 6) {
      const invoiceType = parts[1]; // 发票种类代码
      const invoiceNo = parts[3];   // 发票号码
      const amountStr = parts[4];   // 金额字符串
      const dateStr = parts[5];     // 开票日期 YYYYMMDD

      const dateFormatted = dayjs(dateStr, 'YYYYMMDD');
      const amount = Number(parseFloat(amountStr).toFixed(2));
      const applyAmount = Number(parseFloat(String(props.applyAmount || 0)).toFixed(2));

      if (dateFormatted.isValid()) {
        formData.value.invoiceNo = invoiceNo;
        formData.value.date = dateFormatted.toDate();
        formData.value.amount = amount;
      }

      // 金额校验与强提示
      if (props.applyAmount !== undefined && amount !== applyAmount) {
  
            ElMessage.warning(`发票金额（${amount}）与申请金额（${applyAmount}）不一致，请确认！`);
       
      }
    } else {
      ElMessage.warning(`解析失败,请扫描正确的数电发票二维码`);
    }
  });
});

onBeforeUnmount(() => {
  removeBarCodeListener?.();
});
</script>

<script lang="ts">
export default { name: 'FinanceInvoiceForm' };
</script>

<style lang="scss" scoped>
@import url('./index.scss');
</style>
