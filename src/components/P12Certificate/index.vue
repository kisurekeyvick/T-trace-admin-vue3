<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="900"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="120"
    >
      <div 
        class="uploadCertificateBox"
        :class="[
          formData.p12FilePath ? 'success' : ''
        ]"
        v-loading="isGenerate"
      >
        <div class="uploadCertificateBox-alert">
          <el-alert
            class="mb-15px"
            :closable="false"
            type="warning"
            show-icon
            title="本工具仅用于便捷生成符合条件的电子签章证书，无法保证证书法律效力。如需更安全、可靠的证书，请使用 CA 机构发行的证书。"
          />
        </div>

        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="证书别名:" prop="alias">
              <el-input 
                v-model="formData.alias" 
                clearable 
                placeholder="请输入证书别名" 
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Keystore密码:" prop="keystorePass">
              <el-input 
                v-model="formData.keystorePass" 
                type="password" 
                placeholder="请输入密码"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button 
          :disabled="disableGC"
          type="primary" 
          @click="handleGenerate">
          生成并下载
        </el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import { getInitFormData, generateCertificateInfo } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  title: string
}>();

const dialogVisible = ref(true);

/** 是否处于证书生成中 */
const isGenerate = ref<boolean>(false);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  alias: [{ required: true, message: '请输入证书别名', trigger: 'blur' }],
  keystorePass: [{ required: true, message: '请输入Keystore密码', trigger: 'blur' }],
  p12FilePath: [{ required: true, message: '请上传证书', trigger: 'blur' }],
});

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

/**
 * @desc 是否能够点击生成证书
 */
const disableGC = computed(() => {
  const { alias, keystorePass } = formData.value;
  if (alias && keystorePass) {
    return false;
  }

  return true;
})

/**
 * @function
 * @desc 生成证书
 */
const handleGenerate = async () => {
  const { downLoadFile } = generateCertificateInfo(formData.value);
  downLoadFile();
  emit('complete');
}
</script>
<script lang="ts">
export default { name: 'P12Certificate' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
