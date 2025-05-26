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
      <el-form-item label="申请日期" prop="applyDate">
        <el-date-picker
          v-model="formData.applyDate"
          type="date"
          placeholder="选择申请日期"
        />
      </el-form-item>
      <el-form-item label="合同编号" prop="contractNo">
        <el-input v-model="formData.contractNo" placeholder="请输入合同编号" />
      </el-form-item>
      <el-form-item label="合同名称" prop="contractName">
        <el-input v-model="formData.contractName" placeholder="请输入合同名称" />
      </el-form-item>
      <el-form-item label="变更协议编号" prop="changeNo">
        <el-input v-model="formData.changeNo" placeholder="请输入变更协议编号" />
      </el-form-item>
      <el-form-item label="变更内容" prop="changeContent">
        <!-- <Editor v-model="formData.changeContent" height="150px" /> -->
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.changeContent"
        />
      </el-form-item>
      <el-form-item label="发起方" prop="initiator">
        <el-input v-model="formData.initiator" placeholder="请输入发起方" />
      </el-form-item>
      <el-form-item label="审批状态" prop="approvalStatus">
        <el-radio-group v-model="formData.approvalStatus">
          <template v-for="item in approvalStatusOptions" :key="item.value">
            <el-radio 
              :label="item.value">{{ item.label }}</el-radio>
          </template>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="签署状态" prop="signStatus">
        <el-radio-group v-model="formData.signStatus">
          <template v-for="item in signStatusOptions" :key="item.value">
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
import * as apis from '@/api/ledger/contractPerformance/contractChange/index';
import { getApprovalStatusOptions, getSignStatusOptions } from '../../config';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  applyDate: undefined,
  contractNo: undefined,
  contractName: undefined,
  changeNo: undefined,
  changeContent: undefined,
  initiator: undefined,
  approvalStatus: undefined,
  signStatus: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

const approvalStatusOptions = ref<any[]>(getApprovalStatusOptions());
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
      formData.value = await apis.getLedgerContractChange(id)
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
      await apis.createLedgerContractChange(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerContractChange(data)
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
    applyDate: undefined,
    contractNo: undefined,
    contractName: undefined,
    changeNo: undefined,
    changeContent: undefined,
    initiator: undefined,
    approvalStatus: undefined,
    signStatus: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerContractChangeForm' };
</script>