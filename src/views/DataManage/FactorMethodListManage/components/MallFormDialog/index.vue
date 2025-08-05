<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="850"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="120"
    >
      <!-- <el-form-item label="类型:" prop="type">
        <el-select
            v-model="formData.type"
            @change="handleGoodsTypeChange"
            :style="{ width: '300px' }"
          >
            <el-option
              v-for="item in goodsTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
        </el-select>
      </el-form-item> -->
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="关联检测因子:" v-if="formData.type !== goodTypeEnum.OTHER" required>
            <div>
              <template v-if="detectionFactorRef">
                <el-tag 
                  class="elTagTaskItem"
                  type="success"
                  closable
                  @close="handleDetectionFactorAction('clear')"
                >{{ detectionFactorRef.name }}</el-tag>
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
            <!-- <div class="detectionFactorsBox">
              <template v-if="formData.name">
                <el-tag 
                  class="elTagTaskItem"
                  type="success"
                  closable
                  @close="removeDetectionFactor"
                >{{ formData.name }}</el-tag>
              </template>

              <el-button 
                class="detectionFactorsBox-editBtn"
                type="primary" 
                plain
                size="small"
                :icon="EditPen"  
                circle
                @click="handleShowDetectionFactorDialog"
              />
            </div> -->
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联检测方法:" prop="method">
            <div class="">
              <template v-if="methodInfo">
                <el-tag 
                  class="elTagTaskItem"
                  type="success"
                  closable
                  @close="handlerMethodAction('clear')"
                >{{ methodInfo?.name }}</el-tag>
              </template>

              <el-button 
                class="detectionFactorsBox-editBtn"
                type="primary" 
                plain
                size="small"
                :icon="EditPen"  
                circle
                @click="handlerMethodAction('choose')"
              />
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联采样模版:" prop="sampleTemplate">
            <div class="">
              <template v-if="sampleTempInfo">
                <el-tag 
                  class="elTagTaskItem"
                  type="success"
                  closable
                  @close="handlerSampleTempAction('clear')"
                >{{ sampleTempInfo?.name }}</el-tag>
              </template>

              <el-button 
                class="detectionFactorsBox-editBtn"
                type="primary" 
                plain
                size="small"
                :icon="EditPen"  
                circle
                @click="handlerSampleTempAction('choose')"
              />
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分类:" prop="sampleTypeId">
            <el-tree-select
              v-model="formData.sampleTypeId"
              :data="categoryOptions"
              check-strictly
              clearable
              filterable
              :render-after-expand="false"
              class="!w-240px" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否分包" prop="isSubContractFactor">
            <el-select 
              v-model="formData.isSubContractFactor" 
              clearable 
              class="!w-240px" 
              placeholder="请选择"
            >
              <el-option label="分包" :value="true" />
              <el-option label="自营" :value="false" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="价格(元):" prop="price">
            <el-input-number
              v-model="formData.price"
              :min="0"
              controls-position="right"
              placeholder="请输入价格"
              class="!w-240px" 
            />
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="关联介质:" prop="mediums">
            <el-select 
              v-model="formData.mediums" 
              clearable 
              placeholder="请选择"
              class="!w-240px"
            >
              <el-option
                v-for="dict in mediumOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关联采样仪类型:" prop="instrumentMiddleCategories">
            <el-select
              v-model="formData.instrumentMiddleCategories" 
              multiple
              clearable 
              placeholder="请选择"
              class="!w-240px" 
            >
              <el-option
                v-for="dict in instrumentTypeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采样时长(分钟):" prop="duration">
            <el-input-number
                v-model="formData.duration"
                :min="1"
                controls-position="right"
                placeholder="请输入"
                class="!w-240px" 
              />
          </el-form-item>
        </el-col> -->
        <el-col :span="24">
          <el-form-item label="备注:" prop="description">
            <el-input 
              :rows="5"
              type="textarea"
              v-model="formData.description"
              placeholder="请输入备注"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template v-if="detectionFactorDialogProps.show">
      <DetectionFactorChoose 
        :title="detectionFactorDialogProps.title"
        :choosedFactor="detectionFactorDialogProps.choosedFactor"
        @close="handleDetectionFactorAction('close')"
        @complete="handleCompleteDetectionFactorDialog"
      />
    </template>

    <template v-if="methodChooseProps.show">
      <DetectionMethodChoose 
        :title="methodChooseProps.title"
        :choosedMethod="methodChooseProps.choosedMethod"
        @close="handlerMethodAction('close')"
        @complete="handleCompleteMethodChoose"
      />
    </template>

    <template v-if="sampleTempChooseProps.show">
      <ChooseDataSampleTemplateDialog 
        :title="sampleTempChooseProps.title"
        :choosedSampleTemp="sampleTempChooseProps.choosedSampleTemp"
        @close="handlerSampleTempAction('close')"
        @complete="handleCompleteSampleTempChoose"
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
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import * as apis from '@/api/quotedPrice/mallList/index';
// import * as detectionFactorApis from '@/api/data/detectionFactor/index';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import DetectionMethodChoose from '@/views/DataManage/DetectionMethodManage/components/DetectionMethodChoose/index.vue';
import DetectionFactorChoose from '@/views/DataManage/DetectionFactorListManage/components/DetectionFactorChoose/index.vue';
import ChooseDataSampleTemplateDialog from '@/views/DataManage/DataSampleTemplateListManage/components/ChooseDataSampleTemplateDialog/index.vue';
import { getInitFormData, goodTypeEnum } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  instrumentTypeOptions: any[]
  mediumOptions: any[]
  categoryOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入名称', trigger: 'blur' }],
  isSubContractFactor: [{  required: true, message: '请选择', trigger: 'blur' }],
  detectionFactor: [{  required: true, message: '请选择关联检测因子', trigger: 'blur' }],
  type: [{  required: true, message: '请选择因子套餐类型', trigger: 'blur' }],
  price: [{  required: true, message: '请输入价格', trigger: 'blur' }],
  sampleTypeId: [{  required: true, message: '请选择', trigger: 'blur' }],
  // mediums: [{  required: true, message: '请选择', trigger: 'blur' }],
  // duration: [{  required: true, message: '请输入', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});


/** 因子选择，弹窗 */
const detectionFactorRef = ref<any>(null);
const detectionFactorDialogProps = ref<{
  show: boolean
  title: string
  choosedFactor: null,
}>({
  show: false,
  title: '',
  choosedFactor: null,
});

/** 方法选择，弹窗 */
const methodInfo = ref<any>(null);
const methodChooseProps = ref<{
  show: boolean
  title: string
  choosedMethod: any,
}>({
  show: false,
  title: '',
  choosedMethod: null,
});

/** 采样模版选择，弹窗 */
const sampleTempInfo = ref<any>(null);
const sampleTempChooseProps = ref<{
  show: boolean
  title: string
  choosedSampleTemp: any,
}>({
  show: false,
  title: '',
  choosedSampleTemp: null,
});

/**
 * @function
 * @desc 加载详情
 */
const loadDetail = () => {
  if (props.action === 'add') {
    return;
  }

  const { id } = props.record;
  apis.getMallDetail({ id }).then(res => {
    if (res) {
      //@ts-ignore
      formData.value = {
        ...pick(res, [
          'name', 'description', 'detectionFactors',
          'price', 'type', 
          // 'duration', 'instrumentMiddleCategories', 'mediums', 
          'isSubContractFactor', 'sampleTypeId'
        ]),
      }

      const { detectionFactors } = res;
      if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
        const originFactor = detectionFactors[0];
        const { detectionMethodId, detectionMethodName } = originFactor;

        /** 更新检测方法 */
        methodInfo.value = {
          id: Number(detectionMethodId),
          name: detectionMethodName
        };

        detectionFactorRef.value = {
          originId: originFactor.id,
          ...pick(originFactor, [
            'detectionId', 'detectionName',
          ]),
          id: originFactor.detectionId,
          name: originFactor.detectionName
        };
      }
    }
  });
}

/**
 * @function
 * @desc 针对因子的操作
 */
const handleDetectionFactorAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的因子 */
    detectionFactorRef.value = null;
  } else if (action === 'choose') {
    /** 选择因子 */
    detectionFactorDialogProps.value = {
      show: true,
      title: '因子选择',
      choosedFactor: cloneDeep(detectionFactorRef.value)
    };
  } else if (action === 'close') {
    /** 关闭因子方法 */
    detectionFactorDialogProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成因子选择弹窗
 */
const handleCompleteDetectionFactorDialog = (selectFactor) => {
  handleDetectionFactorAction('close');

  if (selectFactor) {
    detectionFactorRef.value = {
      ...selectFactor,
      detectionId: selectFactor.id,
      detectionName: selectFactor.name,
      isNew: true
    };
  }
}

/**
 * @function
 * @desc 针对方法的操作
 */
 const handlerMethodAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的方法 */
    methodInfo.value = null;
  } else if (action === 'choose') {
    /** 选择方法 */
    methodChooseProps.value = {
      show: true,
      title: '检测方法选择',
      choosedMethod: cloneDeep(methodInfo.value)
    };
  } else if (action === 'close') {
    /** 关闭选择方法 */
    methodChooseProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择方法
 * @param selectMethod 
 */
const handleCompleteMethodChoose = (selectMethod) => {
  handlerMethodAction('close');
  if (selectMethod) {
    methodInfo.value = cloneDeep(selectMethod);
  }
}

/**
 * @function
 * @desc 采样模版操作
 */
const handlerSampleTempAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的采样模版 */
    sampleTempInfo.value = null;
  } else if (action === 'choose') {
    /** 选择采样模版 */
    sampleTempChooseProps.value = {
      show: true,
      title: '采样模版选择',
      choosedSampleTemp: cloneDeep(sampleTempInfo.value)
    };
  } else if (action === 'close') {
    /** 关闭选择采样模版 */
    sampleTempChooseProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择采样模版
 */
const handleCompleteSampleTempChoose = (selectSampleTemp) => {
  handlerSampleTempAction('close');
  if (selectSampleTemp) {
    sampleTempInfo.value = cloneDeep(selectSampleTemp);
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
  if (!detectionFactorRef.value) {
    message.warning('请选择检测因子');
    return;
  }

  if (!methodInfo.value) {
    message.warning('请选择检测方法');
    return;
  }

  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;    
    const payload = {
      ...pick(formData.value, [
        'type', 'sampleTypeId', 'isSubContractFactor','price', 
        'description', 
        // 'mediums', 'instrumentMiddleCategories', 'duration', 
      ]),
      name: detectionFactorRef.value.name,
      detectionFactors: [detectionFactorRef.value].map(item => {
        const { isNew } = item;
        return {
          ...!isNew && {
            /** 不是新的 */
            id: item.originId,
          }, 
          detectionId: item.detectionId,
          detectionName: item.detectionName,
          detectionMethodId: methodInfo.value.id,
          detectionMethodName: methodInfo.value.name,
          count: 1
        }
      })
    };

    const useApiFunc = props.action === 'edit' ? apis.updateMall({
      id: props.record?.id,
      ...payload,
    }) : apis.createMall({
      ...payload,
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

onMounted(() => {
  loadDetail();
})
</script>
<script lang="ts">
export default { name: 'MallFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>