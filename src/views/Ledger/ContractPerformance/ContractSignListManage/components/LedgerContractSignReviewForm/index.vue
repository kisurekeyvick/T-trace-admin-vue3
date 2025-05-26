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
      <el-form-item label="发起日期" prop="startDate">
        <el-date-picker
          v-model="formData.startDate"
          type="date"
          placeholder="选择发起日期"
          class="!w-240px"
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
      <el-form-item label="合同类型" prop="contractType">
        <el-select
          v-model="formData.contractType"
          placeholder="请选择合同类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in contractTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="交易单位" prop="counterparty">
        <el-input v-model="formData.counterparty" placeholder="请输入交易单位" />
      </el-form-item>
      <el-form-item label="签订金额" prop="amount">
        <el-input v-model="formData.amount" placeholder="请输入签订金额" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="申请人" prop="applicant">
        <el-input v-model="formData.applicant" placeholder="请输入申请人" />
      </el-form-item>
      <el-form-item label="审批人" prop="approver">
        <el-input v-model="formData.approver" placeholder="请输入审批人" />
      </el-form-item>
      <el-form-item label="审批结果" prop="approvalResult">
        <el-select
          v-model="formData.approvalResult"
          placeholder="请选择审批结果"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in approvalResultOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="审批日期" prop="approvalDate">
        <el-date-picker
          v-model="formData.approvalDate"
          type="date"
          placeholder="选择审批日期"
          class="!w-240px"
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
import * as apis from '@/api/ledger/contractPerformance/contractSign/index';
import { getContractTypeOptions, getApprovalResultOptions } from '../../config';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  startDate: undefined,
  applyContent: undefined,
  contractType: undefined,
  counterparty: undefined,
  amount: undefined,
  currency: undefined,
  applicant: undefined,
  approver: undefined,
  approvalResult: undefined,
  approvalDate: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

const contractTypeOptions = ref<any[]>(getContractTypeOptions());
const approvalResultOptions = ref<any[]>(getApprovalResultOptions());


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
      formData.value = await apis.getLedgerContractSignReview(id)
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
    const data = formData.value as any
    if (formType.value === 'create') {
      await apis.createLedgerContractSignReview(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractSignReview(data)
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
    startDate: undefined,
    applyContent: undefined,
    contractType: undefined,
    counterparty: undefined,
    amount: undefined,
    currency: undefined,
    applicant: undefined,
    approver: undefined,
    approvalResult: undefined,
    approvalDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractSignReviewForm' };
</script>