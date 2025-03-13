<template>
  <div class="PriceCalculator">
    <ContentWrap>
      <!-- 右侧抽屉固定展示 -->
      <LeftForm 
        :readable="false"
        ref="LeftFormRef"
        @change="handleLeftFormChange"
      />

      <div>
        优惠后总计
      </div>
    </ContentWrap>

    <ContentWrap>
      <RightPanelForm 
        ref="RightPanelFormRef"
        :panelData="panelData"
        :showPanelName="showPanelName"
        @change="handleRightPanelFormChange"
      />
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router';
import LeftForm from './components/LeftForm/index.vue';
import { panelNameEnum, payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import RightPanelForm from './components/RightPanelForm/index.vue';

const message = useMessage();
const router = useRouter();

/** 实例 */
const LeftFormRef = ref<any>(null);
const RightPanelFormRef = ref(null);

/** 新增/编辑 */
const actionRef = ref<string>('add');

/** 右侧展示的表单 */
const showPanelName = ref<panelNameEnum | null>(null)

/** 
 * 表单panel所需要的数据
 */
const panelData = ref<any>(null);

/**
 * @function
 * @desc 左侧表单配置发生变化
 */
const handleLeftFormChange = (data: IChangePayload) => {
  const { action, payload } = data;

  if (action === payloadActionEnum.panelShow) {
    showPanelName.value = payload.panelName!;
    panelData.value = payload.panelData;
  }
}

/**
 * @function
 * @desc 右侧表单发生变化
 */
const handleRightPanelFormChange = (data: IChangePayload) => {
  const { action, payload } = data;

  if (action === payloadActionEnum.rightPanelpositionUpdate) {
    /** 右侧表单发生变化 */
    const data = {
      source: panelData.value,
      value: payload.value
    };
    LeftFormRef.value && LeftFormRef.value.onUpdatePosition(data);
  } else if (action === payloadActionEnum.rightPanelCategoryUpdate) {
    /** 分类发生变化 */
    const data = {
      source: panelData.value,
      value: payload.value
    };
    LeftFormRef.value && LeftFormRef.value.onUpdateCategory(data);
  } else if (action === payloadActionEnum.rightPanelFactorUpdate) {
    /** 因子发生变化 */
    const data = {
      source: panelData.value,
      value: payload.value
    };
    LeftFormRef.value && LeftFormRef.value.onUpdateCategory(data);
  }
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  if (actionRef.value === 'add') {
    return;
  }
}

onMounted(() => {
  const { query } = router.currentRoute.value;
  const { action } = query as any;
  actionRef.value = action || 'add';

  laodDetail();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>