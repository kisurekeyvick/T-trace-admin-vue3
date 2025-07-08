<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="申请用印文件" prop="preSealFilePath">
        <BussinessUploadFile
          v-model="formData.preSealFilePath"
          :fileType="['pdf']"
          :limit="1"
          :fileSize="50"
        />
      </el-form-item>
      <el-form-item label="用印类型" prop="sealType">
        <el-select v-model="formData.sealType" placeholder="请选择用印类型">
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.SEAL_APPLICATION_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否电子用印" prop="isESeal">
        <el-select
          v-model="formData.isESeal"
          placeholder="请选择是否电子用印"
          clearable
          class="!w-240px"
        >
          <el-option label="是" :value="true" />
          <el-option label="否" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item label="用印理由" prop="reason">
        <el-input 
          v-model="formData.reason"
          :rows="5"
          type="textarea"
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
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { BussinessUploadFile } from '@/components/UploadFile';
import * as apis from '@/api/contract/sealApply/index';
import { omit } from 'lodash-es';

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<any>({
  preSealFilePath: '',
  applyFileName: undefined,
  sealType: undefined,
  isESeal: undefined,
  reason: '',
})
const formRules = reactive({
  preSealFilePath: [{ required: true, message: '请上传文件', trigger: 'blur' }],
  sealType: [{ required: true, message: '请选择用印类型', trigger: 'blur' }],
  isESeal: [{ required: true, message: '是否电子用印不能为空', trigger: 'blur' }]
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
      const source: any = await apis.getSealApply(id);
      const fileInfo = {
        path: source['preSealFilePath'],
        name: source['applyFileName'],
      };
      formData.value = {
        ...omit(source, ['preSealFilePath', 'applyFileName']),
        preSealFilePath: JSON.stringify(fileInfo)
      };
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
    const fileInfo = JSON.parse(data.preSealFilePath);

    if (formType.value === 'create') {
      await apis.createSealApply({
        ...omit(data, ['preSealFilePath']),
        preSealFilePath: fileInfo['path'],
        applyFileName: fileInfo['name'],
      })
      message.success('保存成功')
    } else {
      await apis.updateSealApply({
        ...omit(data, ['preSealFilePath']),
        preSealFilePath: fileInfo['path'],
        applyFileName: fileInfo['name'],
      })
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
    preSealFilePath: '',
    applyFileName: undefined,
    sealType: undefined,
    isESeal: undefined,
  }
  formRef.value?.resetFields()
}
</script>
<script lang="ts">
export default { name: 'SealApplyForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>