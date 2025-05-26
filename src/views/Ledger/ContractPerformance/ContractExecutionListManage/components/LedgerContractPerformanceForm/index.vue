<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="序号" prop="serialNo">
        <el-input v-model="formData.serialNo" placeholder="请输入序号" />
      </el-form-item>
      <el-form-item label="合同编号" prop="contractNo">
        <el-input v-model="formData.contractNo" placeholder="请输入合同编号" />
      </el-form-item>
      <el-form-item label="合同名称" prop="contractName">
        <el-input v-model="formData.contractName" placeholder="请输入合同名称" />
      </el-form-item>
      <el-form-item label="签订日期" prop="signDate">
        <el-date-picker
          v-model="formData.signDate"
          type="date"
          placeholder="选择签订日期"
        />
      </el-form-item>
      <el-form-item label="交易单位" prop="counterparty">
        <el-input v-model="formData.counterparty" placeholder="请输入交易单位" />
      </el-form-item>
      <el-form-item label="合同金额" prop="amount">
        <el-input v-model="formData.amount" placeholder="请输入合同金额" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="履约期限" prop="performancePeriod">
        <el-input v-model="formData.performancePeriod" placeholder="请输入履约期限" />
      </el-form-item>
      <el-form-item label="履约率" prop="performanceRate">
        <el-input v-model="formData.performanceRate" placeholder="请输入履约率" />
      </el-form-item>
      <el-form-item label="履约状态" prop="performanceStatus">
        <el-radio-group v-model="formData.performanceStatus">
          <!-- <el-radio label="1">请选择字典生成</el-radio> -->
          <template v-for="item in performanceStatusOptions" :key="item.value">
            <el-radio 
              :label="item.value">{{ item.label }}</el-radio>
          </template>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import * as apis from '@/api/ledger/contractPerformance/contractExecution/index';
import { getPerformanceStatusOptions } from '../../config';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  contractNo: undefined,
  contractName: undefined,
  signDate: undefined,
  counterparty: undefined,
  amount: undefined,
  currency: undefined,
  performancePeriod: undefined,
  performanceRate: undefined,
  performanceStatus: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

const performanceStatusOptions = ref<any[]>(getPerformanceStatusOptions());

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增' : '修改';
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await apis.getLedgerContractPerformance(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as any;
    if (formType.value === 'create') {
      await apis.createLedgerContractPerformance(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractPerformance(data)
      message.success('保存成功')
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    serialNo: undefined,
    contractNo: undefined,
    contractName: undefined,
    signDate: undefined,
    counterparty: undefined,
    amount: undefined,
    currency: undefined,
    performancePeriod: undefined,
    performanceRate: undefined,
    performanceStatus: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractLendingForm' };
</script>