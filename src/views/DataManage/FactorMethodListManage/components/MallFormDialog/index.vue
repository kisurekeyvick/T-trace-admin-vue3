<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="950"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-position="top"
      v-loading="formProps.loading"
      :label-width="80"
    >
      <el-row :gutter="24">
        <el-col :span="24">
          <el-table
            class="detectionFactorList"
            :data="detectionFactorList"
            border
          >
            <el-table-column align="left" width="200" label="关联检测因子" prop="factor">
              <template #default="scope">
                <div>
                  <template v-if="scope?.row?.factor">
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      closable
                      @close="handleDetectionFactorAction('clear', scope.row)"
                    >{{ scope.row.factor?.name }}</el-tag>
                  </template>

                  <el-button 
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handleDetectionFactorAction('choose', scope.row)"
                  />
                </div>
              </template>
            </el-table-column>
            <el-table-column align="left" min-width="400" label="关联检测方法" prop="method">
              <template #default="scope">
                <div class="">
                  <template v-if="scope.row?.method?.name">
                    <el-tag 
                      class="elTagTaskMethodItem"
                      type="success"
                      closable
                      @close="handlerMethodAction('clear', scope.row)"
                    >{{ scope.row?.method?.name }}</el-tag>
                  </template>

                  <el-button 
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handlerMethodAction('choose', scope.row)"
                  />
                </div>
              </template>
            </el-table-column>
            <el-table-column align="left" width="300" label="关联采样模版" prop="method">
              <template #default="scope">
                <div class="">
                  <template v-if="scope.row?.template?.name">
                    <el-tag 
                      class="elTagTaskMethodItem"
                      type="success"
                      closable
                      @close="handlerSampleTempAction('clear', scope.row)"
                    >{{ scope.row?.template?.name }}</el-tag>
                  </template>

                  <el-button 
                    type="primary" 
                    plain
                    size="small"
                    :icon="EditPen"  
                    circle
                    @click="handlerSampleTempAction('choose', scope.row)"
                  />
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-col>

        <el-col :span="12">
          <el-form-item label="方法因子名称:" prop="name">
            <el-input 
              v-model="formData.name"
              placeholder="请输入方法因子名称"
              clearable
              class="!w-350px" 
            />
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
              style="width: 350px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否分包:" prop="isSubContractFactor">
            <el-select 
              v-model="formData.isSubContractFactor" 
              clearable 
              class="!w-350px" 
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
              class="!w-350px" 
            />
          </el-form-item>
        </el-col>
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
import { generateUUID } from '@/utils'
// import * as detectionFactorApis from '@/api/data/detectionFactor/index';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import DetectionMethodChoose from '@/views/DataManage/DetectionMethodManage/components/DetectionMethodChoose/index.vue';
import DetectionFactorChoose from '@/views/DataManage/DetectionFactorListManage/components/DetectionFactorChoose/index.vue';
import ChooseDataSampleTemplateDialog from '@/views/DataManage/DataSampleTemplateListManage/components/ChooseDataSampleTemplateDialog/index.vue';
import { getInitFormData, goodTypeEnum, buildDetectionFactorItem } from './config';
import type { IFormData, DetectionFactorItemType } from './config';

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

/** 因子+检测方法列表 */
const detectionFactorList = ref<Array<DetectionFactorItemType>>([buildDetectionFactorItem()]);

/** 因子选择，弹窗 */
// const detectionFactorRef = ref<any>(null);
const detectionFactorDialogProps = ref<{
  show: boolean; title: string; uuid?: any;
  choosedFactor: null,
}>({
  show: false, title: '', uuid: '',
  choosedFactor: null,
});

/** 方法选择，弹窗 */
// const methodInfo = ref<any>(null);
const methodChooseProps = ref<{
  show: boolean; title: string; uuid?: any;
  choosedMethod: any,
}>({
  show: false, title: '', uuid: '',
  choosedMethod: null,
});

/** 采样模版选择，弹窗 */
// const sampleTempInfo = ref<any>(null);
const sampleTempChooseProps = ref<{
  show: boolean; title: string; uuid?: any;
  choosedSampleTemp: any,
}>({
  show: false, title: '', uuid: '',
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
          'name', 'description', 'detectionFactor',
          'price', 'type', 
          // 'duration', 'instrumentMiddleCategories', 'mediums', 
          'isSubContractFactor', 'sampleTypeId'
        ]),
      };


      detectionFactorList.value = [res.detectionFactor].map(item => {
        const originFactor = item;
        const { detectionMethodId, detectionMethodName } = originFactor;
        const factor = {
          originId: originFactor.id,
          ...pick(originFactor, [
            'detectionId', 'detectionName',
          ]),
          id: originFactor.detectionId,
          name: originFactor.detectionName
        };
        const method = {
          id: Number(detectionMethodId),
          name: detectionMethodName
        };
        const template = {
          id: res['templateMetaId'],
          name: res['templateMetaName']
        };
        return { factor, method, template, uuid: generateUUID };
      });
    }
  });
}

/**
 * @function
 * @desc 针对因子的操作
 */
const handleDetectionFactorAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的因子 */
    record.factor = null;
  } else if (action === 'choose') {
    /** 选择因子 */
    detectionFactorDialogProps.value = {
      show: true,
      title: '因子选择',
      uuid: record.uuid,
      choosedFactor: cloneDeep(record.factor)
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
    const result = {
      ...selectFactor,
      detectionId: selectFactor.id,
      detectionName: selectFactor.name,
    };

    const { uuid } = detectionFactorDialogProps.value;
    const index = detectionFactorList.value.findIndex(item => item.uuid === uuid);
    if (index > -1) {
      detectionFactorList.value[index]['factor'] = result;
      formData.value.name = selectFactor.name;
    }
  }
}

/**
 * @function
 * @desc 针对方法的操作
 */
 const handlerMethodAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的方法 */
    record.method = null;
  } else if (action === 'choose') {
    /** 选择方法 */
    methodChooseProps.value = {
      show: true,
      title: '检测方法选择',
      uuid: record.uuid,
      choosedMethod: record.method,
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
    const { uuid } = methodChooseProps.value;
    const index = detectionFactorList.value.findIndex(item => item.uuid === uuid);
    if (index > -1) {
      detectionFactorList.value[index]['method'] = cloneDeep(selectMethod);
    }
  }
}

/**
 * @function
 * @desc 采样模版操作
 */
const handlerSampleTempAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的采样模版 */
    record.template = null;
  } else if (action === 'choose') {
    /** 选择采样模版 */
    sampleTempChooseProps.value = {
      show: true,
      title: '采样模版选择',
      uuid: record.uuid,
      choosedSampleTemp: record.template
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
    const { uuid } = sampleTempChooseProps.value;
    const index = detectionFactorList.value.findIndex(item => item.uuid === uuid);
    if (index > -1) {
      detectionFactorList.value[index]['template'] = cloneDeep(selectSampleTemp);
    }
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
  const isValidDFList = detectionFactorList.value.every(item => {
    return item.factor && item.method;
  });

  if (!isValidDFList) {
    message.warning('请完善关联检测因子级检测方法');
    return;
  }

  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    /** Warning: 目前只会存在一个检测因子，以后可能会拓展出来 */
    const [ detectionFactor ] = detectionFactorList.value;
    // const name = detectionFactor.factor.name;
    const { template } = detectionFactor;

    let templateInfo = {};
    if (detectionFactor.template) {
      Object.assign(templateInfo, {
        templateMetaId: template.id,
        templateMetaName: template.name
      });
    }

    const payload = {
      ...pick(formData.value, [
        'type', 'sampleTypeId', 'isSubContractFactor','price', 
        'description', 
        // 'mediums', 'instrumentMiddleCategories', 'duration', 
      ]),
      name: formData.value.name,
      ...templateInfo,
      detectionFactor: detectionFactorList.value.map(item => {
        const { factor, method } = item;
        return {
          ...item.originId && {
            /** 不是新的 */
            id: item.originId,
          },
          detectionId: factor.detectionId,
          detectionName: factor.detectionName,
          detectionMethodId: method.id,
          detectionMethodName: method.name,
          count: 1
        }
      })[0]
    };
    debugger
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