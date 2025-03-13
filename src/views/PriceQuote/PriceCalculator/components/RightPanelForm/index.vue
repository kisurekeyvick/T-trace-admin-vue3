<template>
  <div class="RightConfigForm">
    <template v-if="showPanelName === panelNameEnum.category">
      <RightPanelCategoryForm 
        :panelData="panelData"
        @change="handleFormChange"
      />
    </template>

    <template v-if="showPanelName === panelNameEnum.position">
      <RightPanelPositionForm 
        :panelData="panelData"
        @change="handleFormChange"
      />
    </template>

    <template v-if="showPanelName === panelNameEnum.factor">
      <RightPanelFactorForm 
        :panelData="panelData"
        @change="handleFormChange"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import RightPanelCategoryForm from '@/views/PriceQuote/PriceCalculator/components/RightPanelCategoryForm/index.vue';
import RightPanelPositionForm from '@/views/PriceQuote/PriceCalculator/components/RightPanelPositionForm/index.vue';
import RightPanelFactorForm from '@/views/PriceQuote/PriceCalculator/components/RightPanelFactorForm/index.vue';
import { panelNameEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';

/** emit事件 */
const emit = defineEmits(['change']);

/** 传递的参数 */
const props = defineProps<{
  showPanelName: string | null
  panelData: any
}>();

/**
 * @function
 * @desc panel表单发生变化
 */
const handleFormChange = (payload: IChangePayload) => {
  emit('change', payload);
}
</script>
<script lang="ts">
export default { name: 'RightPanelForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>