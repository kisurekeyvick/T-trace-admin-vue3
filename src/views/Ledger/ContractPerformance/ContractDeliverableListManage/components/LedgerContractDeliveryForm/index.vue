<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="150px"
      v-loading="formLoading"
    >
      <el-form-item label="序号" prop="serialNo">
        <el-input v-model="formData.serialNo" placeholder="请输入序号" />
      </el-form-item>
      <el-form-item label="产品/服务名称" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入产品/服务名称" />
      </el-form-item>
      <el-form-item label="实际交付日期" prop="actualDeliveryDate">
        <el-date-picker
          v-model="formData.actualDeliveryDate"
          type="date"
          placeholder="选择实际交付日期"
        />
      </el-form-item>
      <el-form-item label="产品/服务型号属性" prop="productModel">
        <el-input v-model="formData.productModel" placeholder="请输入产品/服务型号属性" />
      </el-form-item>
      <el-form-item label="数量" prop="quantity">
        <el-input v-model="formData.quantity" placeholder="请输入数量" />
      </el-form-item>
      <el-form-item label="单位" prop="unit">
        <el-input v-model="formData.unit" placeholder="请输入单位" />
      </el-form-item>
      <el-form-item label="金额" prop="amount">
        <el-input v-model="formData.amount" placeholder="请输入金额" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="经办人" prop="handler">
        <el-input v-model="formData.handler" placeholder="请输入经办人" />
      </el-form-item>
      <el-form-item label="交易单位" prop="counterparty">
        <el-input v-model="formData.counterparty" placeholder="请输入交易单位" />
      </el-form-item>
      <el-form-item label="经办人及联系方式" prop="counterpartyContact">
        <el-input v-model="formData.counterpartyContact" placeholder="请输入交易单位经办人及联系方式" />
      </el-form-item>
      <el-form-item label="物流信息" prop="logisticsInfo">
        <el-input v-model="formData.logisticsInfo" placeholder="请输入物流信息" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import * as apis from '@/api/ledger/contractPerformance/contractDeliverable/index';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  productName: undefined,
  actualDeliveryDate: undefined,
  productModel: undefined,
  quantity: undefined,
  unit: undefined,
  amount: undefined,
  currency: undefined,
  handler: undefined,
  counterparty: undefined,
  counterpartyContact: undefined,
  logisticsInfo: undefined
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
      formData.value = await apis.getLedgerContractDelivery(id)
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
      await apis.createLedgerContractDelivery(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractDelivery(data)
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
    productName: undefined,
    actualDeliveryDate: undefined,
    productModel: undefined,
    quantity: undefined,
    unit: undefined,
    amount: undefined,
    currency: undefined,
    handler: undefined,
    counterparty: undefined,
    counterpartyContact: undefined,
    logisticsInfo: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractDeliveryForm' };
</script>