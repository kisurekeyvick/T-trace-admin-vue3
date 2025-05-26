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
      <el-form-item label="争议日期" prop="disputeDate">
        <el-date-picker
          v-model="formData.disputeDate"
          type="date"
          placeholder="选择争议日期"
        />
      </el-form-item>
      <el-form-item label="争议单位" prop="disputeParty">
        <el-input v-model="formData.disputeParty" placeholder="请输入争议单位" />
      </el-form-item>
      <el-form-item label="合同编号" prop="contractNo">
        <el-input v-model="formData.contractNo" placeholder="请输入合同编号" />
      </el-form-item>
      <el-form-item label="合同名称" prop="contractName">
        <el-input v-model="formData.contractName" placeholder="请输入合同名称" />
      </el-form-item>
      <el-form-item label="争议内容" prop="disputeContent">
        <!-- <Editor v-model="formData.disputeContent" height="150px" /> -->
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.disputeContent"
        />
      </el-form-item>
      <el-form-item label="争议金额" prop="disputeAmount">
        <el-input v-model="formData.disputeAmount" placeholder="请输入争议金额" />
      </el-form-item>
      <el-form-item label="币种" prop="currency">
        <el-input v-model="formData.currency" placeholder="请输入币种" />
      </el-form-item>
      <el-form-item label="解决方式" prop="solution">
        <el-input v-model="formData.solution" placeholder="请输入解决方式" />
      </el-form-item>
      <el-form-item label="处理状态" prop="disputeStatus">
        <el-radio-group v-model="formData.disputeStatus">
          <!-- <el-radio label="1">请选择字典生成</el-radio> -->
          <template v-for="item in disputeStatusOptions" :key="item.value">
            <el-radio 
              :label="item.value">{{ item.label }}</el-radio>
          </template>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="处理完毕日期" prop="completeDate">
        <el-date-picker
          v-model="formData.completeDate"
          type="date"
          placeholder="选择处理完毕日期"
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
import * as apis from '@/api/ledger/contractPerformance/contractDispute/index';
import { getDisputeStatusOptions } from '../../config';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  disputeDate: undefined,
  disputeParty: undefined,
  contractNo: undefined,
  contractName: undefined,
  disputeContent: undefined,
  disputeAmount: undefined,
  currency: undefined,
  solution: undefined,
  disputeStatus: undefined,
  completeDate: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

const disputeStatusOptions = ref<any[]>(getDisputeStatusOptions());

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
      formData.value = await apis.getLedgerContractDispute(id)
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
      await apis.createLedgerContractDispute(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractDispute(data)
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
    disputeDate: undefined,
    disputeParty: undefined,
    contractNo: undefined,
    contractName: undefined,
    disputeContent: undefined,
    disputeAmount: undefined,
    currency: undefined,
    solution: undefined,
    disputeStatus: undefined,
    completeDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractDisputeForm' };
</script>