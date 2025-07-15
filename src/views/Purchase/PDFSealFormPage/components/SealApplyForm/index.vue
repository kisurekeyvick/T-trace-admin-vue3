<template>
  <div
    class="SealApplyForm" 
    :class="[
      inBpmnView ? 'inBpmnView' : 'baseForm'
    ]"
  >
    <p class="SealApplyForm-title" v-if="title">
      {{ title }}
    </p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          :disabled="readable"
          label-width="120px"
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
            <el-select v-model="formData.sealType" clearable placeholder="请选择用印类型">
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
          <el-form-item label="用印理由" prop="applyReason">
            <el-input 
              v-model="formData.applyReason"
              placeholder="请输入用印理由"
              :rows="5"
              type="textarea"
              clearable
              maxlength="300"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <template v-if="action === 'view' && !inBpmnView">
        <el-tab-pane label="审批记录" name="bpmnRecord">
          <el-scrollbar>
            <ProcessInstanceTaskList
              ref="processInstanceTaskListRef"
            />
          </el-scrollbar>
        </el-tab-pane>
      </template>
    </el-tabs>
  </div>
</template>
<script setup lang="ts">
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { BussinessUploadFile } from '@/components/UploadFile';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
import { omit } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
}>()

/** 当前的Tab */
const activeTab = ref('baseDetail')

const formData = ref<any>({
  preSealFilePath: '',
  applyFileName: undefined,
  sealType: undefined,
  isESeal: undefined,
  applyReason: '',
});
const formRules = reactive({
  preSealFilePath: [{ required: true, message: '请上传文件', trigger: 'blur' }],
  sealType: [{ required: true, message: '请选择用印类型', trigger: 'blur' }],
  isESeal: [{ required: true, message: '是否电子用印不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = async () => {
  return new Promise((resolve, reject) => {
    formRef.value.validate().then(res => {
      const data = formData.value as any;
      const fileInfo = JSON.parse(data.preSealFilePath);
      const payload = {
        ...omit(data, ['preSealFilePath']),
        preSealFilePath: fileInfo['path'],
        applyFileName: fileInfo['name'],
      }

      resolve(payload);
    })
  });
}

const loadBpmnTasks = (id: string) => {
  if (processInstanceTaskListRef.value) {
    processInstanceTaskListRef.value.onLoadTasks(id);
  }
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  const fileInfo = {
    path: resData['preSealFilePath'],
    name: resData['applyFileName'],
  };
  formData.value = {
    ...omit(resData, ['preSealFilePath', 'applyFileName']),
    preSealFilePath: JSON.stringify(fileInfo)
  };

  nextTick(() => {
    const { processInstanceId } = resData;
    loadBpmnTasks(processInstanceId);
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})
</script>
<script lang="ts">
export default { name: 'SealApplyForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>