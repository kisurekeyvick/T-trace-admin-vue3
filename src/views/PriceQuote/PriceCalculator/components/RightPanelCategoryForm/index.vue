<template>
  <div class="RightPanelFormItem">
    <div class="title">
      点位选择
    </div>
    <template v-if="customInfo">
      <template v-if="pointsLocation.length > 0">
        <template v-for="point in pointsLocation" :key="point.uuid">
          <span 
            class="pointItem"
            :class="[
              curSelectPoint && curSelectPoint.uuid === point.uuid ? 'select' : ''
            ]"
            @click="toggleSelect(point)"
          >
            {{ point.label }}
          </span>
        </template>
      </template>
      <template v-else>
        <el-empty description="当前客户没有配置点位" />
      </template>

      <div class="operation">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          label-width="120px"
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

        <el-button type="primary" @click="handleAddPoint">添加点位</el-button>
      </div>

      <div class="footer">
        <el-button type="primary" @click="handleComplete">完成配置</el-button>
      </div>
    </template>
    <template v-else>
      <el-empty description="请选择客户，再选择点位" />
    </template>
  </div>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import type { IFormData } from './config';
import { initFormData } from './config'

/** 传递的参数 */
const props = defineProps<{
  showPanelName: string
  pannelData: any
}>();

/** emit事件 */
const emit = defineEmits(['change']);

/** 点位 */
const pointsLocation = ref<IFormData[]>([]);
const curSelectPoint = ref<IFormData | null>(null);

/** 表单数据 */
const formRef = ref<FormInstance>();
const formRule = reactive<FormRules<any>>({
  label: [{  required: true, message: '请输入坐标名称', trigger: 'blur' }],
});
const formData = reactive<IFormData>({
  ...initFormData()
});

watch(() => props.pannelData, (pannelData: any) => {
  if (pannelData) {
    try {
      const { customInfo } = pannelData || {};
      pointsLocation.value = JSON.parse(customInfo?.pointLocation);
    } catch (error) {}
  } else {
    pointsLocation.value = [];
  }
}, { immediate: true });

/**
 * @function
 * @desc toggle点位
 * @param point 
 */
const toggleSelect = (point: IFormData) => {
  if (curSelectPoint && curSelectPoint.value?.uuid === point.uuid) {
    curSelectPoint.value = null;
  } else {
    curSelectPoint.value = point;
  }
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

    /**
     * TODO: 接口调用
     */
    pointsLocation.value.unshift({...formData});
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
      value: curSelectPoint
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