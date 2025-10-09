<template>
  <div class="RightPanelFormItem">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="选择点位" name="1">
        <template v-if="pointsLocation.length > 0">
          <div class="pointList">
            <template v-for="point in pointsLocation" :key="point.uuid">
              <span 
                class="pointItem"
                :class="[
                  curSelectPoint && curSelectPoint.uuid === point.uuid ? 'select' : ''
                ]"
                v-if="point.label"
                @click="toggleSelect(point)"
              >
                {{ point.label }}
              </span>
            </template>
          </div>

          <div class="footer">
            <el-button type="primary" @click="handleComplete">提交配置</el-button>
          </div>
        </template>
        <template v-else>
          <el-empty description="请确保选择客户，以及客户是否配置采样点位" />
        </template>
      </el-collapse-item>
      <el-collapse-item title="新增点位" name="2">
        <template v-if="cacheCustomInfo">
          <div class="operation">
            <el-form
              ref="formRef"
              :model="formData"
              :rules="formRule"
              label-width="90px"
              label-position="top"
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
                  :rows="6"
                  type="textarea"
                />
              </el-form-item>
            </el-form>

            <div class="footer">
              <el-button type="primary"  @click="handleResetPoint">
                重置
              </el-button>
              <el-button type="primary"  @click="handleAddPoint">
                保存
              </el-button>
            </div>
          </div>
        </template>
        <template v-else>
          <el-empty description="请选择客户，再新增点位" />
        </template>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
<script lang="ts" setup>
import * as customApis from '@/api/custom/customList/index';
import { usePriceStore } from '@/store/modules/price';
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import type { IPositionFormData } from './config';
import { initFormData } from './config'
import { cloneDeep } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  panelData: any
}>();

const message = useMessage();
const priceStore = usePriceStore();

/** emit事件 */
const emit = defineEmits(['change']);

/** 缓存的客户信息 */
const cacheCustomInfo = ref<any>(null);

/** 点位 */
const pointsLocation = ref<IPositionFormData[]>([]);
const curSelectPoint = ref<IPositionFormData | null>(null);

const activeName = ref<string>('');

/** 表单数据 */
const formRef = ref<FormInstance>();
const formRule = reactive<FormRules<any>>({
  label: [{  required: true, message: '请输入坐标名称', trigger: 'blur' }],
});
const formData = reactive<IPositionFormData>({
  ...initFormData()
});

watch(() => props.panelData, (panelData: any) => {
  if (panelData) {
    try {
      /** 更新点位数据 */
      pointsLocation.value = JSON.parse(panelData?.customInfo?.pointLocation || '[]');
      console.log('panelData', panelData);
      if (panelData?.data?.position) {
        curSelectPoint.value = cloneDeep(panelData?.data?.position);
      } else {
        curSelectPoint.value = null;
      }
    } catch (error) {}
  } else {
    pointsLocation.value = [];
  }
}, { immediate: true });



watch(() => priceStore.customerInRightPanel, (customerInfo) => {
  /** 缓存客户信息 */
  cacheCustomInfo.value = cloneDeep(customerInfo || null);

  if (customerInfo) {
    pointsLocation.value = [];
    try {
      nextTick(() => {
        const nextPointsLocation = JSON.parse(customerInfo?.pointLocation || '[]');
        pointsLocation.value = cloneDeep(nextPointsLocation);

        if (Array.isArray(nextPointsLocation) && nextPointsLocation.length === 0) {
          ElMessage({
            type: 'warning',
            message: `请前往客户管理，对客户${customerInfo.name || ''}进行点位配置，或者直接切换 "新增点位" 直接进行点位配置`,
            duration: 1000 * 10
          });

          activeName.value = '2';
        }
      })
    } catch (error) {}
  } else {
    pointsLocation.value = [];
  }
}, { immediate: true })

/**
 * @function
 * @desc toggle点位
 * @param point 
 */
const toggleSelect = (point: IPositionFormData) => {
  if (curSelectPoint && curSelectPoint.value?.uuid === point.uuid) {
    curSelectPoint.value = null;
  } else {
    curSelectPoint.value = point;
  }
}

/**
 * @function
 * @desc 重置点位
 */
const handleResetPoint = () => {
  formRef.value?.resetFields();
}

/**
 * @function
 * @desc 添加点位
 */
const handleAddPoint = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    const nextPointsLocation = cloneDeep(pointsLocation.value);
    nextPointsLocation.unshift({...formData});
    const pointLocationStr = JSON.stringify(nextPointsLocation);
    priceStore.updateCustomerRightPanelByPosition(pointLocationStr);
    const payload = {
      id: cacheCustomInfo?.value?.id,
      pointLocation: pointLocationStr
    };
    customApis.updateCustomer(payload).then(res => {
      if (res) {
        /** 更新store内存上的客户采样点位 */
        priceStore.updateCustomerRightPanelByPosition(pointLocationStr);
        /** 表单数据重置 */
        message.success('新增成功');
        formRef.value?.resetFields();
      }
    });
  });
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = () => {
  const payload: IChangePayload = {
    action: payloadActionEnum.rightPanelpositionUpdate,
    payload: {
      value: cloneDeep(curSelectPoint.value)
    }
  };
  
  emit('change', payload);
}

</script>
<script lang="ts">
export default { name: 'RightPanelCategoryForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>