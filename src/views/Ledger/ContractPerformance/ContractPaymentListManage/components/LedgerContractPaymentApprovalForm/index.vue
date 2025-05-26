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
      <el-form-item label="申请时间" prop="applyTime">
        <el-date-picker
          v-model="formData.applyTime"
          type="date"
          placeholder="选择申请时间"
        />
      </el-form-item>
      <el-form-item label="申请内容" prop="applyContent">
        <!-- <Editor v-model="formData.applyContent" height="150px" /> -->
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.applyContent"
        />
      </el-form-item>
      <el-form-item label="申请金额" prop="applyAmount">
        <el-input v-model="formData.applyAmount" placeholder="请输入申请金额" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="交易单位" prop="counterparty">
        <el-input v-model="formData.counterparty" placeholder="请输入交易单位" />
      </el-form-item>
      <el-form-item label="申请人" prop="applicant">
        <el-input v-model="formData.applicant" placeholder="请输入申请人" />
      </el-form-item>
      <el-form-item label="审批人" prop="approver">
        <el-input v-model="formData.approver" placeholder="请输入审批人" />
      </el-form-item>
      <el-form-item label="审批结果" prop="approvalResult">
        <el-input v-model="formData.approvalResult" placeholder="请输入审批结果" />
      </el-form-item>
      <el-form-item label="审批日期" prop="approvalDate">
        <el-date-picker
          v-model="formData.approvalDate"
          type="date"
          placeholder="选择审批日期"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import * as apis from '@/api/ledger/contractPerformance/contractPayment/index';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  applyTime: undefined,
  applyContent: undefined,
  applyAmount: undefined,
  currency: undefined,
  counterparty: undefined,
  applicant: undefined,
  approver: undefined,
  approvalResult: undefined,
  approvalDate: undefined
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
      formData.value = await apis.getLedgerContractPaymentApproval(id)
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
      await apis.createLedgerContractPaymentApproval(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractPaymentApproval(data)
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
    applyTime: undefined,
    applyContent: undefined,
    applyAmount: undefined,
    currency: undefined,
    counterparty: undefined,
    applicant: undefined,
    approver: undefined,
    approvalResult: undefined,
    approvalDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractPaymentApprovalForm' };
</script>