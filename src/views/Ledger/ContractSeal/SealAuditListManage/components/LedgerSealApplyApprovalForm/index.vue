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
        <el-input v-model="formData.serialNo" placeholder="请输入序号" clearable />
      </el-form-item>
      <el-form-item label="申请日期" prop="applyDate">
        <el-date-picker
          v-model="formData.applyDate"
          type="date"
          placeholder="选择申请日期"
          clearable
        />
      </el-form-item>
      <el-form-item label="用印日期" prop="sealDate">
        <el-date-picker
          v-model="formData.sealDate"
          type="date"
          placeholder="选择用印日期"
          clearable
        />
      </el-form-item>
      <el-form-item label="用印文件名称" prop="fileName">
        <el-input v-model="formData.fileName" placeholder="请输入用印文件名称" clearable />
      </el-form-item>
      <el-form-item label="用印类型" prop="sealType">
        <el-select 
          v-model="formData.sealType" 
          placeholder="请选择用印类型" clearable
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否外出用印" prop="isExternal">
        <el-input v-model="formData.isExternal" placeholder="请输入是否外出用印" clearable />
      </el-form-item>
      <el-form-item label="用印地点" prop="sealPlace">
        <el-input v-model="formData.sealPlace" placeholder="请输入用印地点"  clearable/>
      </el-form-item>
      <el-form-item label="申请人" prop="applicant">
        <el-input v-model="formData.applicant" placeholder="请输入申请人" clearable />
      </el-form-item>
      <el-form-item label="审批人" prop="approver">
        <el-input v-model="formData.approver" placeholder="请输入审批人" clearable />
      </el-form-item>
      <el-form-item label="审批结果" prop="approvalResult">
        <el-input v-model="formData.approvalResult" placeholder="请输入审批结果" clearable />
      </el-form-item>
      <el-form-item label="审批日期" prop="approvalDate">
        <el-date-picker
          v-model="formData.approvalDate"
          type="date"
          placeholder="选择审批日期"
          clearable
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
import * as apis from '@/api/ledger/contractSeal/ledgersealapplyapproval/index';

/** 合同用印申请、审批管理 表单 */
defineOptions({ name: 'LedgerSealApplyApprovalForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  applyDate: undefined,
  sealDate: undefined,
  fileName: undefined,
  sealType: undefined,
  isExternal: undefined,
  sealPlace: undefined,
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
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await apis.getLedgerSealApplyApproval(id)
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
    debugger
    if (formType.value === 'create') {
      await apis.createLedgerSealApplyApproval(data)
      message.success(t('common.createSuccess'))
    } else {
      await apis.updateLedgerSealApplyApproval(data)
      message.success(t('common.updateSuccess'))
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
    sealDate: undefined,
    fileName: undefined,
    sealType: undefined,
    isExternal: undefined,
    sealPlace: undefined,
    applicant: undefined,
    approver: undefined,
    approvalResult: undefined,
    approvalDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerSealApplyApprovalForm' };
</script>