<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="因子名称" prop="factor">
        <el-input v-model="formData.factor" placeholder="请输入因子名称" />
      </el-form-item>
      <el-form-item label="方法名称" prop="method">
        <el-input v-model="formData.method" placeholder="请输入方法名称" />
      </el-form-item>
      <el-form-item label="价格(元)" prop="price">
        <el-input-number 
          v-model="formData.price" 
          placeholder="请输入价格"
          controls-position="right" 
          class="!w-240px" 
          :min="0"
        />
      </el-form-item>
      <!-- <el-form-item label="售价(元)" prop="payPrice">
        <el-input-number 
          v-model="formData.payPrice" 
          placeholder="请输入售价"
          controls-position="right" 
          class="!w-240px" 
          :min="0"
        />
      </el-form-item> -->
      <!-- <el-form-item label="税" prop="vat">
        <el-input v-model="formData.vat" placeholder="请输入税" />
      </el-form-item> -->
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="formData.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="item in statusOptions"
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
import * as apis from '@/api/data/dataSubcontractFactor/index';
import { getStatusOptions } from '../../config';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  factor: undefined,
  method: undefined,
  price: undefined,
  // payPrice: undefined,
  vat: undefined,
  remark: undefined,
  status: undefined
})
const formRules = reactive({
  factor: [{ required: true, message: '因子名称不能为空', trigger: 'blur' }],
  method: [{ required: true, message: '方法名称不能为空', trigger: 'blur' }],
  // payPrice: [{ required: true, message: '售价不能为空', trigger: 'blur' }],
  // vat: [{ required: true, message: '税不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

const statusOptions = ref<any[]>(getStatusOptions());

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
      formData.value = await apis.getSubcontractFactor(id)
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
      await apis.createSubcontractFactor(data)
      message.success('保存成功')
    } else {
      await apis.updateSubcontractFactor(data)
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
    factor: undefined,
    method: undefined,
    price: undefined,
    payPrice: undefined,
    vat: undefined,
    remark: undefined,
    status: undefined
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'SubcontractFactorForm' };
</script>