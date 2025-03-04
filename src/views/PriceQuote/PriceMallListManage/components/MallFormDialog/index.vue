<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1200"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="140"
    >
      <el-form-item label="名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          clearable
          placeholder="请输入名称"
          :style="{ width: '300px' }"
        />
      </el-form-item>
      <el-form-item label="类型:" prop="type">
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
      </el-form-item>
      <el-form-item label="关联检测因子:" v-if="formData.type !== goodTypeEnum.OTHER">
        <div class="productDetectionsBox">
          <el-button 
            class="productDetectionsBox-editBtn"
            type="primary" 
            plain
            size="small"
            :icon="EditPen"  
            @click="handleShowDetectionFactorDialog"
          >添加因子</el-button>

          <el-table
            :data="formData.productDetections"
            size="small"
            border
            stripe
            max-height="300px"
          >
            <el-table-column prop="label" label="因子">
              <template #default="scope">
                <span>{{ scope.row.label }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="count" label="数量" width="140">
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.count"
                  :min="1"
                  controls-position="right"
                  placeholder="请输入数量"
                  size="small"
                  :style="{ width: '120px' }"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="100">
              <template #default="scope">
                <el-button link type="danger" size="small" @click="removeDetectionFactor(scope.$index)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- <div class="detectionFactor">
            <p class="detectionFactor-title">因子列表</p>
            <div class="detectionFactor-list">
              <template v-for="factor in listStore.detectionFactorList" :key="factor.id">
                <el-tag
                  class="factor-item"
                  :type="detectionFactorSelectd(factor)"
                  @click="toggleSelectFactor(factor)"
                >
                  {{ factor.name }}
                </el-tag>
              </template>
            </div>
          </div> -->
        </div>
      </el-form-item>
      <el-form-item label="价格(元):" prop="price">
        <el-input-number
          v-model="formData.price"
          :min="0"
          controls-position="right"
          placeholder="请输入价格"
        />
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
        :selectedDetections="formData.productDetections"
        :curGoodsTypeMultipleRef="curGoodsTypeMultipleRef"
        @close="handleCloseDetectionFactorDialog"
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
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import * as apis from '@/api/quotedPrice/mallList/index';
import * as detectionFactorApis from '@/api/data/detectionFactor/index';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import DetectionFactorDialog from '@/views/PriceQuote/PriceMallListManage/components/DetectionFactorDialog/index.vue';
import { getInitFormData, goodsType, goodTypeEnum } from './config';
import type { IFormData, IFactorItem } from './config';
import { ElMessage } from 'element-plus';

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

// const detectionFactorOptions = ref<any>([]);
const goodsTypeOptions = ref<any[]>(goodsType());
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

/**
 * TODO:
 */
 watch(() => props.record, (record: any) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name',
        ]),
      };
    }
}, { immediate: true })

/**
 * @function
 * @desc 商品类型发生变化
 */
const handleGoodsTypeChange = (value: string) => {
  formData.value.productDetections = [];
  const target = goodsTypeOptions.value.find(item => item.value === value);
  if (target) {
    curGoodsTypeMultipleRef.value = target.relationFactorMultiple;
  }
}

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

  formData.value.productDetections = cloneDeep(list);
}

/**
 * @function
 * @desc 判断是否选中因子
 * @param factor 
 */
const detectionFactorSelectd = (factor: IFactorItem) => {
  const isSelect = formData.value.productDetections.some(i => i.detectionId === factor.id);
  return isSelect ? 'success' : 'info';
}

/**
 * @function
 * @desc toggle选中因子
 * @param factor 
 */
const toggleSelectFactor = (factor: IFactorItem) => {
  const index = formData.value.productDetections.findIndex(i => i.detectionId === factor.id);
  if (index > -1) {
    /** 选中了 */
    formData.value.productDetections.splice(index, 1);
  } else {
    /** 之前没有选中 */
    if (curGoodsTypeMultipleRef.value) {
      /** 允许多选 */
      formData.value.productDetections.unshift({
        label: factor.name, 
        detectionId: factor.id,
        count: 1,
      });
    } else {
      /** 不允许多选，此时为单选 */
      if (formData.value.productDetections.length === 0) {
        formData.value.productDetections.unshift({
          label: factor.name, detectionId: factor.id,
          count: 1,
        });
      } else {
        message.warning('当前类型为单选状态，不可多选！');
      }
    }
  }
}

/**
 * @function
 * @desc 移除选中的检测因子
 */
const removeDetectionFactor = (index: number) => {
  formData.value.productDetections.splice(index, 1);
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

    formProps.value.loading = true;
    const useApiFunc = props.action === 'edit' ? apis.updateMall({
      id: props.record?.id,
      ...formData.value,
    }) : apis.createMall({
      ...formData.value,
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
  });
}

/**
 * @function
 * @desc 加载基础数据
 */
const loadBasicData = () => {
  return new Promise( (resolve, reject) => {
    Promise.all([
      detectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 })
    ]).then((res) => {
      const [detectionFactorListRes] = res;
      listStore.value = {
        detectionFactorList: detectionFactorListRes.list
      };
      resolve('')
    });
  });
}

onMounted(() => {
  loadBasicData().then(() => {

  });
})
</script>
<script lang="ts">
export default { name: 'MallFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>