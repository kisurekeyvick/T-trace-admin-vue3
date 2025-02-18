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
      label-width="110px"
      v-loading="formProps.loading"
    >
      <el-form-item label="任务名称:" prop="name">
        <el-input 
          v-model="formData.name"
          clearable
          placeholder="请输入任务名称"
        />
      </el-form-item>
      <el-form-item label="检测因子:" prop="detectionFactorIds">
        <!-- 
          filterable
          v-model="formData.detectionFactorIds" 
          clearable 
          remote
          reserve-keyword
          :remote-method="remoteSearchDetectionFactor"
          :loading="detectionFactorProps.loading"
          placeholder="请选择检测因子"
        -->
        <el-select 
          filterable
          v-model="formData.detectionFactorIds" 
          clearable 
          placeholder="请选择检测因子"
        >
          <el-option
            v-for="dict in detectionFactorptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否领取仪器:" prop="receiveInstrument">
        <el-switch 
          size="large"
          v-model="formData.receiveInstrument" 
          inline-prompt
          active-text="领取"
          inactive-text="不领取"  
          @change="handleReceiveInstrumentChange"
        />
      </el-form-item>

      <template v-if="formData.receiveInstrument">
        <el-form-item label="检测仪器类型:" prop="instrumentMiddleCategories">
          <el-select v-model="formData.instrumentMiddleCategories" clearable placeholder="请选择检测仪器类型">
            <el-option
              v-for="dict in instrumentTypeOptions"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
      </template>

      <el-form-item label="样品种类:" prop="sampleTypes">
        <el-select 
          v-model="formData.sampleTypes" 
          clearable 
          multiple
          placeholder="请选择样品种类">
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
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as apis from '@/api/task/prefabricateTask/index';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { pick } from 'lodash-es';
import AMapSelect from '@/components/AMap/index.vue';
import type { IOptions, IFormData } from './config';
import { getInitFormData } from './config';

const message = useMessage();
const router = useRouter();

const factorOptions = ref<IOptions>([]);
/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  instrumentTypeOptions: IOptions
  sampleTypeOptions: IOptions
  detectionFactorptions: IOptions
}>();

/** 资质参数 */
// const detectionFactorProps = ref<{
//   options: any[]
//   loading: boolean
// }>({
//   options: [],
//   loading: false
// });

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入任务名称', trigger: 'blur' }], 
  detectionFactorIds: [{  required: true, message: '请选择检测因子', trigger: 'blur' }],
  instrumentMiddleCategories: [{  required: true, message: '请选择检测仪器类型', trigger: 'blur' }],
  sampleTypes: [{  required: true, message: '请选择样品种类', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

// const remoteSearchDetectionFactor = (query: string) => {
//   if (query) {
//     detectionFactorProps.value.loading = true;
//     const payload = {
//       name: query,
//       pageNo: 1,
//       pageSize: 50,
//     };
//     DetectionFactorApis.getDetectionFactorList(payload).then(res => {
//       const { list } = res;
//       detectionFactorProps.value.options = list.map(item => ({
//         label: item.name,
//         value: item.id
//       }));
//     }).finally(() => {
//       detectionFactorProps.value.loading = false;
//     });
//   } else {
//     detectionFactorProps.value.options = [];
//   }
// }

/**
 * @function
 * @desc 是否领取仪器发生变化
 */
const handleReceiveInstrumentChange = () => {
  formData.value.instrumentMiddleCategories = '';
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

    formProps.value.loading = true;
    const { sampleTypes, detectionFactorIds } = formData.value;
    const detectionFactorObj = props.detectionFactorptions.find(option => String(option.value) === String(detectionFactorIds));

    /**
     * TODO: 等待修改 sampleTypes的值应该是string[]
     *       detectionFactorIds  的存储也存疑
     */
    const payload = {
      sampleTypes: (sampleTypes || []).join(','),
      detectionFactorIds: detectionFactorObj?.value || ''
    };
    
    const useApiFunc = props.action === 'edit' ? apis.updateTaskTemplate({
      id: props.record?.id,
      ...formData.value,
      ...payload
    }) : apis.createTaskTemplate({
      ...formData.value,
      ...payload
    });

    useApiFunc.then(res => {
      if (res) {
          ElMessage({
              message: '保存成功',
              type: 'success',
          });

          emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  })
}


watch(() => props.record, (record) => {
    if (record) {
      const { sampleTypes, detectionFactorIds } = record;

      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'instrumentMiddleCategories',
          'remark',
        ]),
        sampleTypes: (sampleTypes || '').split(','),
        detectionFactorIds
      };
    }
}, { immediate: true })

onMounted(() => {
})
</script>
<script lang="ts">
export default { name: 'PrefabricateFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>