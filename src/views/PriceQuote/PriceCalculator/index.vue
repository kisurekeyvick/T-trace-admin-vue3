<template>
  <div class="PriceCalculator">
    <ContentWrap>
      <!-- 右侧抽屉固定展示 -->
      <LeftForm 
        @change="handleLeftFormChange"
      />

      <div>
        优惠后总计
      </div>
    </ContentWrap>

    <ContentWrap>
      <RightPanelForm 
        :showPanelName="showPanelName"
        @change="handleRightPanelFormChange"
      />
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
import LeftForm from './components/LeftForm/index.vue';
import { panelNameEnum, payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import RightPanelForm from './components/RightPanelForm/index.vue';

const message = useMessage();

/** 右侧展示的表单 */
const showPanelName = ref<panelNameEnum | null>(null)

/** 
 * 表单的一些参数信息
 */
/** 采样定位 */
const pointOptions = ref<any[]>([])

/**
 * @function
 * @desc 左侧表单配置发生变化
 */
const handleLeftFormChange = (data: IChangePayload) => {
  const { action, payload } = data;

  if (action === payloadActionEnum.panelShow) {
    showPanelName.value = payload.panelName!;
  }
}

/**
 * @function
 * @desc 右侧表单发生变化
 */
const handleRightPanelFormChange = (data: IChangePayload) => {
  const { action, payload } = data;

  if (action === payloadActionEnum.panelChange) {
    /** 右侧表单发生变化 */
  }
}

</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>