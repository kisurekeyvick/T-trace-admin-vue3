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
      <el-form-item label="撤销日期" prop="cancelDate">
        <el-date-picker
          v-model="formData.cancelDate"
          type="date"
          placeholder="选择撤销日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="申请单位" prop="applyOrg">
        <el-input v-model="formData.applyOrg" placeholder="请输入申请单位" />
      </el-form-item>
      <el-form-item label="撤销协议编号" prop="cancelNo">
        <el-input v-model="formData.cancelNo" placeholder="请输入撤销协议编号" />
      </el-form-item>
      <el-form-item label="撤销原因" prop="cancelReason">
        <el-input v-model="formData.cancelReason" placeholder="请输入撤销原因" />
      </el-form-item>
      <el-form-item label="审批时间" prop="approvalTime">
        <el-date-picker
          v-model="formData.approvalTime"
          type="date"
          placeholder="选择审批时间"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="签署状态" prop="signStatus">
        <el-select
          v-model="formData.signStatus"
          placeholder="请选择签署状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in signStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import * as apis from '@/api/ledger/contractPerformance/contractRevocation/index';
import { getSignStatusOptions } from '../../config';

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
  cancelDate: undefined,
  applyOrg: undefined,
  cancelNo: undefined,
  cancelReason: undefined,
  approvalTime: undefined,
  signStatus: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref
const signStatusOptions = ref<any[]>(getSignStatusOptions());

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
      formData.value = await apis.getLedgerContractCancel(id)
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
      await apis.createLedgerContractCancel(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractCancel(data)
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
    cancelDate: undefined,
    applyOrg: undefined,
    cancelNo: undefined,
    cancelReason: undefined,
    approvalTime: undefined,
    signStatus: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractCancelForm' };
</script>