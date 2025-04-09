<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="700"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="110"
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
      <el-form-item label="关联检测因子:" v-if="formData.type !== goodTypeEnum.OTHER" required>
        <div class="detectionFactorsBox">
          <template v-if="formData.name">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="removeDetectionFactor"
            >{{ formData.name }}</el-tag>
          </template>
          <!-- <template v-for="(detection, index) in formData.detectionFactors" :key="detection.id">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="removeDetectionFactor(index)"
            >{{ detection.label }}</el-tag>
          </template> -->

          <el-button 
            class="detectionFactorsBox-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleShowDetectionFactorDialog"
          />
        </div>
      </el-form-item>
      <!-- <el-form-item label="名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          clearable
          placeholder="请输入名称"
          :style="{ width: '300px' }"
        />
      </el-form-item> -->
      <el-form-item label="价格(元):" prop="price">
        <el-input-number
          v-model="formData.price"
          :min="0"
          controls-position="right"
          placeholder="请输入价格"
        />
      </el-form-item>
      <el-form-item label="关联检测方法:" prop="method">
        <div class="">
          <template v-if="methodInfo">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleClearMethod()"
            >{{ methodInfo?.name }}</el-tag>
          </template>

          <el-button 
            class="detectionFactorsBox-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            circle
            @click="handleChooseMethod()"
          />
        </div>
      </el-form-item>
      <el-form-item label="备注:" prop="description">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.description"
          placeholder="请输入备注"
          clearable
        />
      </el-form-item>
    </el-form>

    <template v-if="detectionFactorDialogProps.show">
      <DetectionFactorDialog 
        :title="detectionFactorDialogProps.title"
        :detectionFactorList="listStore.detectionFactorList"
        :selectedDetections="formData.detectionFactors"
        :curGoodsTypeMultipleRef="curGoodsTypeMultipleRef"
        @close="handleCloseDetectionFactorDialog"
        @complete="handleCompleteDetectionFactorDialog"
      />
    </template>

    <template v-if="methodChooseProps.show">
      <DetectionMethodChoose 
        :title="methodChooseProps.title"
        :choosedMethod="methodChooseProps.choosedMethod"
        @close="handleCloseMethodChoose"
        @complete="handleCompleteMethodChoose"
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
import DetectionFactorDialog from '@/views/PriceQuote/PriceMallListManage/components/DetectionFactorDialog/index.vue';
import { getInitFormData, goodTypeEnum } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  typeOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入名称', trigger: 'blur' }],
  detectionFactor: [{  required: true, message: '请选择关联检测因子', trigger: 'blur' }],
  type: [{  required: true, message: '请选择因子套餐类型', trigger: 'blur' }],
  price: [{  required: true, message: '请输入价格', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

const curGoodsTypeMultipleRef = ref<boolean>(false);

/** 缓存的列表数据 */
const listStore = ref<{
  detectionFactorList: any[]
}>({
  detectionFactorList: [],
});

const detectionFactorDialogProps = ref<{
  show: boolean
  title: string
}>({
  show: false,
  title: ''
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
        ]),
      }

      const { detectionFactors } = res;
      if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
        const { detectionMethodId, detectionMethodName } = detectionFactors[0];

        /** 更新检测方法 */
        methodInfo.value = {
          id: detectionMethodId,
          name: detectionMethodName
        };
      }
    }
  });
}

/**
 * @function
 * @desc 商品类型发生变化
 */
// const handleGoodsTypeChange = (value: string) => {
//   formData.value.detectionFactors = [];
//   const target = goodsTypeOptions.value.find(item => item.value === value);
//   if (target) {
//     curGoodsTypeMultipleRef.value = target.relationFactorMultiple;
//   }
// }

const handleShowDetectionFactorDialog = () => {
  detectionFactorDialogProps.value = {
    show: true,
    title: `因子选择(${curGoodsTypeMultipleRef.value ? '多选' : '单选'})`
  };
}

/**
 * @function
 * @desc 关闭因子选择弹窗
 */
const handleCloseDetectionFactorDialog = () => {
  detectionFactorDialogProps.value.show = false;
}

/**
 * @function
 * @desc 完成因子选择弹窗
 */
const handleCompleteDetectionFactorDialog = (list) => {
  handleCloseDetectionFactorDialog();

  /**
   * TODO:目前只有通用类型，没有因子套餐概念
   */
  if (Array.isArray(list) && list.length > 0) {
    const factorItem = list[0];
    const { label } = factorItem;
    Object.assign(formData.value, {
      name: label,
    });
  }
  
  formData.value.detectionFactors = cloneDeep(list.map(item => ({
    ...omit(item, ['label'])
  })));
}

/**
 * @function
 * @desc 判断是否选中因子
 * @param factor 
 */
// const detectionFactorSelectd = (factor: IFactorItem) => {
//   const isSelect = formData.value.detectionFactors.some(i => i.detectionId === factor.id);
//   return isSelect ? 'success' : 'info';
// }

/**
 * @function
 * @desc toggle选中因子
 * @param factor 
 */
// const toggleSelectFactor = (factor: IFactorItem) => {
//   const index = formData.value.detectionFactors.findIndex(i => i.detectionId === factor.id);
//   if (index > -1) {
//     /** 选中了 */
//     formData.value.detectionFactors.splice(index, 1);
//   } else {
//     /** 之前没有选中 */
//     if (curGoodsTypeMultipleRef.value) {
//       /** 允许多选 */
//       formData.value.detectionFactors.unshift({
//         label: factor.name, 
//         detectionId: factor.id,
//         count: 1,
//       });
//     } else {
//       /** 不允许多选，此时为单选 */
//       if (formData.value.detectionFactors.length === 0) {
//         formData.value.detectionFactors.unshift({
//           label: factor.name, detectionId: factor.id,
//           count: 1,
//         });
//       } else {
//         message.warning('当前类型为单选状态，不可多选！');
//       }
//     }
//   }
// }

/**
 * @function
 * @desc 移除选中的检测因子
 */
const removeDetectionFactor = () => {
  formData.value.name = '';
  formData.value.detectionFactors = [];
}

/**
 * @function
 * @desc 移除选中的检测因子
 */
// const removeDetectionFactorByIndex = (index: number) => {
//   formData.value.detectionFactors.splice(index, 1);
// }

/**
 * @function
 * @desc 移除选择的方法
 */
const handleClearMethod = () => {
  methodInfo.value = null;
}

/**
 * @function
 * @desc 开始选择方法
 */
const handleChooseMethod = () => {
  methodChooseProps.value = {
    show: true,
    title: '检测方法选择',
    choosedMethod: cloneDeep(methodInfo.value)
  }
}

/**
 * @function
 * @desc 关闭选择方法
 */
const handleCloseMethodChoose = () => {
  methodChooseProps.value.show = false;
}

/**
 * @function
 * @desc 完成选择方法
 * @param selectMethod 
 */
const handleCompleteMethodChoose = (selectMethod) => {
  handleCloseMethodChoose();
  methodInfo.value = cloneDeep(selectMethod);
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
  if (!methodInfo.value) {
    message.warning('请选择检测方法');
    return;
  }

  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const { detectionFactors } = formData.value;
    const { id, name } = methodInfo.value;
    /**
     * TODO: 因为没有因子套餐的概念，所以直接将检测方法塞入第一个item项
     */
    if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
      Object.assign(detectionFactors[0], {
        detectionMethodId: id,
        detectionMethodName: name
      });
    }
    
    const payload = {
      ...pick(formData.value, ['name', 'price', 'description', 'type']),
      detectionFactors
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

/**
 * @function
 * @desc 加载基础数据
 */
// const loadBasicData = () => {
//   return new Promise( (resolve, reject) => {
//     Promise.all([
//       detectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 })
//     ]).then((res) => {
//       const [detectionFactorListRes] = res;
//       listStore.value = {
//         detectionFactorList: detectionFactorListRes.list
//       };
//       resolve('')
//     });
//   });
// }

onMounted(() => {
  // loadBasicData().then(() => {

  // });

  loadDetail();
})
</script>
<script lang="ts">
export default { name: 'MallFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>