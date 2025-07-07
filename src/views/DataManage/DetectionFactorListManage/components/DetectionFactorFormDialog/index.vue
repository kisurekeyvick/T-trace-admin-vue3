<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="130"
    >
      <el-form-item label="因子名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="150"
          show-word-limit
        />
      </el-form-item>
      <!-- <el-form-item label="分类:" prop="sampleTypeId">
        <el-tree-select
          v-model="formData.sampleTypeId"
          :data="categoryOptions"
          check-strictly
          clearable
          filterable
          :render-after-expand="false"
          style="width: 240px"
        />
      </el-form-item> -->
      <!-- <el-form-item label="关联介质:" prop="mediums">
        <el-select v-model="formData.mediums" clearable placeholder="请选择">
          <el-option
            v-for="dict in mediumOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="关联采样仪类型:" prop="instrumentMiddleCategories">
        <el-select
          v-model="formData.instrumentMiddleCategories" 
          multiple
          clearable placeholder="请选择">
          <el-option
            v-for="dict in instrumentTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="采样时长(分钟):" prop="duration">
        <el-input-number
            v-model="formData.duration"
            :min="1"
            controls-position="right"
          />
      </el-form-item> -->
      <el-form-item label="是否化合物:" prop="compound">
        <el-switch
          v-model="formData.compound"
          active-text="是"
          inactive-text="否"
        />
      </el-form-item>
      <template v-if="formData.compound">
        <el-form-item label="化合物关联因子:" required>
          <div>
            <template v-for="(detectionFactor, index) in detectionFactorListRef" :key="detectionFactor.id">
              <el-tag 
                class="elTagTaskItem"
                type="success"
                closable
                @close="handleDetectionFactorAction('clear', index)"
              >{{ detectionFactor.name }}</el-tag>
            </template>

            <el-button 
              class="detectionFactorsBox-editBtn"
              type="primary" 
              plain
              size="small"
              :icon="EditPen"  
              circle
              @click="handleDetectionFactorAction('choose')"
            />
          </div>
        </el-form-item>
      </template>
      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
        />
      </el-form-item>
    </el-form>

    <template v-if="detectionFactorDialogProps.show">
      <DetectionFactorChoose 
        :title="detectionFactorDialogProps.title"
        :choosedFactor="detectionFactorDialogProps.choosedFactor"
        :multiple="true"
        @close="handleDetectionFactorAction('close')"
        @complete="handleCompleteDetectionFactorDialog"
      />
    </template>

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
  computed, reactive, ref, onMounted, watch
} from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/data/detectionFactor/index';
import DetectionFactorChoose from '@/views/DataManage/DetectionFactorListManage/components/DetectionFactorChoose/index.vue';
import * as DictDataApi from '@/api/system/dict/dict.data';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { Plus, Delete, EditPen } from '@element-plus/icons-vue';
import { pick, omit, cloneDeep } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  mediumOptions: any[]
  instrumentTypeOptions: any[]
  categoryOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 因子选择，弹窗 */
const detectionFactorListRef = ref<any[]>([]);
const detectionFactorDialogProps = ref<{
  show: boolean
  title: string
  choosedFactor: any,
}>({
  show: false,
  title: '',
  choosedFactor: null,
});

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入', trigger: 'blur' }],
  mediums: [{  required: true, message: '请选择', trigger: 'blur' }],
  sampleTypeId: [{  required: true, message: '请选择', trigger: 'blur' }],
  duration: [{  required: true, message: '请输入', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'mediums', 'duration', 'remark', 'instrumentMiddleCategories',
          'sampleTypeId'
        ]),
        compound: Number(record.compound) === 1
      };

      const { compoundDetectionFactors } = record;
      if (Array.isArray(compoundDetectionFactors)) {
        detectionFactorListRef.value = compoundDetectionFactors;
      }
    }
}, { immediate: true })

/**
 * @function
 * @desc 针对因子的操作
 */
 const handleDetectionFactorAction = (action: 'clear' | 'choose' | 'close', index?: number) => {
  if (action === 'clear') {
    /** 清空选择的因子 */
    detectionFactorListRef.value.splice(index!, 1);
  } else if (action === 'choose') {
    /** 选择因子 */
    detectionFactorDialogProps.value = {
      show: true,
      title: '检测因子选择',
      choosedFactor: cloneDeep(detectionFactorListRef.value)
    };
  } else if (action === 'close') {
    /** 关闭因子方法 */
    detectionFactorDialogProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成因子选择
 */
 const handleCompleteDetectionFactorDialog = (selectFactorList) => {
  handleDetectionFactorAction('close');
  if (Array.isArray(selectFactorList) && selectFactorList.length > 0) {
    detectionFactorListRef.value = selectFactorList;
  }
}

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    if (formData.value.isCompound && detectionFactorListRef.value.length === 0) {
      message.warning('请选择至少一个化合物关联因子');
      return;
    }

    formProps.value.loading = true;
    const { instrumentMiddleCategories, compound } = formData.value;
    const compoundValue = compound ? '1' : '0';
    const compoundDetectionFactorIds = detectionFactorListRef.value.map(i => i.id).join(',');
    const instrumentMiddleCategoriesStr = (instrumentMiddleCategories || []).join(',');
    const useApiFunc = props.action === 'edit' ? apis.updateDetectionFactor({
      id: props.record?.id,
      ...omit(formData.value, ['formJson', 'instrumentMiddleCategories', 'compound']),
      instrumentMiddleCategories: instrumentMiddleCategoriesStr,
      compoundDetectionFactorIds,
      compound: compoundValue
      // ...formData.value
    }) : apis.createDetectionFactor({
      ...omit(formData.value, ['formJson', 'instrumentMiddleCategories', 'compound']),
      instrumentMiddleCategories: instrumentMiddleCategoriesStr,
      compoundDetectionFactorIds,
      compound: compoundValue
      // ...formData.value
    });

    useApiFunc.then(res => {
      if (res) {
        message.success('保存成功');
        emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

// const loadDictData = () => {
//   const instrumentPayload = {
//     dictType: 'detection_instrument_type',
//     pageNo: 1,
//     pageSize: 50
//   };
//   DictDataApi.getDictDataPage(instrumentPayload).then(res => {
//     const { list } = res;
//     instrumentTypeOptions.value = list;
//   });

//   const mediumPayload = {
//     dictType: 'medium',
//     pageNo: 1,
//     pageSize: 50
//   };
//   DictDataApi.getDictDataPage(mediumPayload).then(res => {
//     const { list } = res;
//     mediumOptions.value = list;
//   });
// }

onMounted(() => {
  // loadDictData();
})
</script>
<script lang="ts">
export default { name: 'DetectionFactorFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>