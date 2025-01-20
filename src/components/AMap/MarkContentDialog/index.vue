<template>
  <Dialog 
    v-model="dialogVisible" 
    title="编辑标注内容" 
    width="500"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="100"
      class="MarkContentDialog"
    >
      <el-form-item label="坐标名称:" prop="label">
        <el-input 
          v-model="formData.label"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="标注内容:" prop="content">
        <el-input 
          v-model="formData.content"
          maxlength="500"
          show-word-limit
          :rows="5"
          type="textarea"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import type { FormInstance, FormRules } from 'element-plus';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  label: string
  content: string
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<{
  content: string
  label: string
}>({ content: '', label: '' });
const formRule = reactive<FormRules<any>>({
  label: [{  required: true, message: '请输入坐标名称', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.content, (content) => {
    if (content) {
      //@ts-ignore
      formData.value.content = content;
    }
}, { immediate: true })

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    emit('complete', { ...formData.value });
  })
}
</script>
<script lang="ts">
export default { name: 'MarkContentDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>