<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="650"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="100px"
    >
      <el-form-item label="检测因子:" prop="detectionFactor">
        <el-select 
          filterable
          v-model="formData.detectionFactor" 
          clearable 
          remote
          reserve-keyword
          :remote-method="remoteSearchDetectionFactor"
          :loading="detectionFactorProps.loading"
          placeholder="请选择检测因子">
          <el-option
            v-for="dict in detectionFactorProps.options"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器类型:" prop="instrumentType">
        <el-select v-model="formData.instrumentType" clearable placeholder="请选择仪器类型">
          <el-option
            v-for="dict in instrumentTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="样品类型:" prop="sampleType">
        <el-select 
          v-model="formData.sampleType" 
          clearable 
          multiple
          placeholder="请选择样品类型">
          <el-option
            v-for="dict in sampleTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          v-model="formData.remark"
          :rows="5"
          type="textarea"
          clearable
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as detectionFactorApis from '@/api/data/detectionFactor/index';
import * as apis from '@/api/task/taskList/index';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import AMapSelect from '@/components/AMap/index.vue';
import { IOptions } from './config';

const message = useMessage();
const router = useRouter();

const factorOptions = ref<IOptions>([]);
/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  instrumentTypeOptions: IOptions[]
  sampleTypeOptions: IOptions[]
}>();

/** 资质参数 */
const detectionFactorProps = ref<{
  options: any[]
  loading: boolean
}>({
  options: [],
  loading: false
});

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<any>({
  customer: '',
});
const formRule = reactive<FormRules<any>>({
  detectionFactor: [{  required: true, message: '请选择检测因子', trigger: 'blur' }],
  instrumentType: [{  required: true, message: '请选择仪器类型', trigger: 'blur' }],
  sampleType: [{  required: true, message: '请选择样品类型', trigger: 'blur' }],
});
const loading = ref(false);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

const remoteSearchDetectionFactor = (query: string) => {
  if (query) {
    detectionFactorProps.value.loading = true;
    /**
     * TODO: 搜索检测因子
     */
    const payload = {
      name: query,
      pageNo: 1,
      pageSize: 50,
    };
    detectionFactorApis.getDetectionFactorList(payload).then(res => {
      const { list } = res;
      debugger
      detectionFactorProps.value.options = list;
    }).finally(() => {
      detectionFactorProps.value.loading = false;
    });
  } else {
    detectionFactorProps.value.options = [];
  }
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

    ElMessage({
      message: '保存成功',
      type: 'success',
    });

    emit('complete');
  })
}

onMounted(() => {
})
</script>
<script lang="ts">
export default { name: 'PrefabricateFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>