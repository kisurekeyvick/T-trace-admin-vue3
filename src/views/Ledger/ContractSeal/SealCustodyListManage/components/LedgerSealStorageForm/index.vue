<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="130px"
      v-loading="formLoading"
    >
      <el-form-item label="序号" prop="serialNo">
        <el-input v-model="formData.serialNo" placeholder="请输入序号" />
      </el-form-item>
      <el-form-item label="印章名称" prop="sealName">
        <el-input v-model="formData.sealName" placeholder="请输入印章名称" />
      </el-form-item>
      <el-form-item label="保管人及保管部门" prop="keeperDept">
        <el-input v-model="formData.keeperDept" placeholder="请输入保管人及保管部门" />
      </el-form-item>
      <el-form-item label="使用范围" prop="usageScope">
        <el-input v-model="formData.usageScope" placeholder="请输入使用范围" />
      </el-form-item>
      <el-form-item label="启用日期" prop="enableDate">
        <el-date-picker
          v-model="formData.enableDate"
          type="date"
          placeholder="选择启用日期"
        />
      </el-form-item>
      <el-form-item label="使用期限" prop="validPeriod">
        <el-input v-model="formData.validPeriod" placeholder="请输入使用期限" />
      </el-form-item>
      <el-form-item label="状态" prop="sealStatus">
        <el-radio-group v-model="formData.sealStatus">
          <el-radio label="1">启用</el-radio>
          <el-radio label="2">停用</el-radio>
          <el-radio label="3">遗失</el-radio>
          <el-radio label="4">销毁</el-radio>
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
import * as apis from '@/api/ledger/contractSeal/ledgersealCustody';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  sealName: undefined,
  keeperDept: undefined,
  usageScope: undefined,
  enableDate: undefined,
  validPeriod: undefined,
  sealStatus: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true;
  dialogTitle.value = type === 'create' ? '新增' : '修改';
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await apis.getLedgerSealStorage(id)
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
      await apis.createLedgerSealStorage(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerSealStorage(data)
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
    sealName: undefined,
    keeperDept: undefined,
    usageScope: undefined,
    enableDate: undefined,
    validPeriod: undefined,
    sealStatus: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerSealStorageForm' };
</script>