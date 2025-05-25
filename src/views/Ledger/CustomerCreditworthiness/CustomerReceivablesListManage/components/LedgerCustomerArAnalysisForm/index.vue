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
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="formData.customerName" placeholder="请输入客户名称" />
      </el-form-item>
      <el-form-item label="合同份数" prop="contractCount">
        <el-input v-model="formData.contractCount" placeholder="请输入合同份数" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="应收金额" prop="receivableAmt">
        <el-input v-model="formData.receivableAmt" placeholder="请输入应收金额" />
      </el-form-item>
      <el-form-item label="已收金额" prop="receivedAmt">
        <el-input v-model="formData.receivedAmt" placeholder="请输入已收金额" />
      </el-form-item>
      <el-form-item label="逾期应收" prop="overdueReceivable">
        <el-input v-model="formData.overdueReceivable" placeholder="请输入逾期应收" />
      </el-form-item>
      <el-form-item label="逾期账龄" prop="overdueAge">
        <el-input v-model="formData.overdueAge" placeholder="请输入逾期账龄" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import * as apis from '@/api/ledger/customerCredit/customerReceivables/index';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  customerName: undefined,
  contractCount: undefined,
  currency: undefined,
  receivableAmt: undefined,
  receivedAmt: undefined,
  overdueReceivable: undefined,
  overdueAge: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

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
      formData.value = await apis.getLedgerCustomerArAnalysis(id)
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
      await apis.createLedgerCustomerArAnalysis(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerCustomerArAnalysis(data)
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
    customerName: undefined,
    contractCount: undefined,
    currency: undefined,
    receivableAmt: undefined,
    receivedAmt: undefined,
    overdueReceivable: undefined,
    overdueAge: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerCustomerArAnalysisForm' };
</script>