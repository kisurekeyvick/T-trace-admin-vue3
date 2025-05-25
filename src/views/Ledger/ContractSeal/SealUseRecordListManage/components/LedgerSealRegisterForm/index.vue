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
      <el-form-item label="用印日期" prop="sealDate">
        <el-date-picker
          v-model="formData.sealDate"
          type="date"
          placeholder="选择用印日期"
        />
      </el-form-item>
      <el-form-item label="印章名称" prop="sealName">
        <el-input v-model="formData.sealName" placeholder="请输入印章名称" />
      </el-form-item>
      <el-form-item label="文件名称" prop="fileName">
        <el-input v-model="formData.fileName" placeholder="请输入文件名称" />
      </el-form-item>
      <el-form-item label="用印次数" prop="sealCount">
        <el-input-number
          v-model="formData.sealCount"
          :min="1"
          controls-position="right"
          :style="{ width: '200px' }"
          placeholder="请输入用印次数" 
        />
      </el-form-item>
      <el-form-item label="用印人" prop="user">
        <el-input v-model="formData.user" placeholder="请输入用印人" />
      </el-form-item>
      <el-form-item label="监印人" prop="supervisor">
        <el-input v-model="formData.supervisor" placeholder="请输入监印人" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import * as apis from '@/api/ledger/contractSeal/ledgersealUseRecord';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  serialNo: undefined,
  sealDate: undefined,
  sealName: undefined,
  fileName: undefined,
  sealCount: undefined,
  user: undefined,
  supervisor: undefined
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增' : '编辑'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await apis.getLedgerSealRegister(id)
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
      await apis.createLedgerSealRegister(data)
      message.success('保存成功')
    } else {
      await apis.updateLedgerSealRegister(data)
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
    sealDate: undefined,
    sealName: undefined,
    fileName: undefined,
    sealCount: undefined,
    user: undefined,
    supervisor: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'LedgerSealRegisterForm' };
</script>