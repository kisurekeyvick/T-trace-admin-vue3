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
      <el-form-item label="开票日期" prop="invoiceDate">
        <el-date-picker
          v-model="formData.invoiceDate"
          type="date"
          placeholder="选择开票日期"
        />
      </el-form-item>
      <el-form-item label="发票类型" prop="invoiceType">
        <el-select v-model="formData.invoiceType" placeholder="请选择发票类型">
          <el-option
            v-for="item in invoiceTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="开票单位" prop="issuer">
        <el-input v-model="formData.issuer" placeholder="请输入开票单位" />
      </el-form-item>
      <el-form-item label="发票号码" prop="invoiceNo">
        <el-input v-model="formData.invoiceNo" placeholder="请输入发票号码" />
      </el-form-item>
      <el-form-item label="价税合计" prop="totalAmount">
        <el-input v-model="formData.totalAmount" placeholder="请输入价税合计" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="开票性质" prop="invoiceProperty">
        <el-select v-model="formData.invoiceProperty" placeholder="请选择发票类型">
          <el-option
            v-for="item in invoicePropertyOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发票状态" prop="invoiceStatus">
        <el-select v-model="formData.invoiceStatus" placeholder="请选择发票类型">
          <el-option
            v-for="item in invoiceStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="关联合同" prop="relatedContract">
        <el-input v-model="formData.relatedContract" placeholder="请输入关联合同" />
      </el-form-item>
      <el-form-item label="开票人" prop="issuerPerson">
        <el-input v-model="formData.issuerPerson" placeholder="请输入开票人" />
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
import * as apis from '@/api/ledger/contractPerformance/contractInvoice/index';
import { getInvoiceTypeOptions, getInvoicePropertyOptions, getInvoiceStatusOptions } from '../../config';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  invoiceDate: undefined,
  invoiceType: undefined,
  issuer: undefined,
  invoiceNo: undefined,
  totalAmount: undefined,
  currency: undefined,
  invoiceProperty: undefined,
  invoiceStatus: undefined,
  relatedContract: undefined,
  issuerPerson: undefined,
  logisticsInfo: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

const invoiceTypeOptions = ref<any>(getInvoiceTypeOptions())
const invoicePropertyOptions = ref<any>(getInvoicePropertyOptions())
const invoiceStatusOptions = ref<any>(getInvoiceStatusOptions())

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
      formData.value = await apis.getLedgerContractInvoice(id)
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
      await apis.createLedgerContractInvoice(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractInvoice(data)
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
    invoiceDate: undefined,
    invoiceType: undefined,
    issuer: undefined,
    invoiceNo: undefined,
    totalAmount: undefined,
    currency: undefined,
    invoiceProperty: undefined,
    invoiceStatus: undefined,
    relatedContract: undefined,
    issuerPerson: undefined,
    logisticsInfo: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractInvoiceForm' };
</script>