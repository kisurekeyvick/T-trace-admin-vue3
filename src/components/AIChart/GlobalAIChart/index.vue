<template>
  <div class="GlobalAIChart">
    <template v-if="!hidePageNameList.includes(curPageName)">
      <DragBox
        :initialX="windowWidth - right"
        :initialY="windowHeight - bottom"
        @drag-move="handleDragAction('isMoving')"
        @drag-complete="handleDragAction('isComplete')"
      >
        <span 
          class="aiBtn"
          @click="handleAIChartAction('show')"
        >
          <i class="iconfont icon-AIduihua"></i>
          AI问答
        </span>
      </DragBox>
    </template>

    <template v-if="dialogProps.show">
      <AIChartDialog 
        title="AI问答"
        @close="handleAIChartAction('close')"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import AIChartDialog from '../AIChartDialog/index.vue';
import DragBox from '@/components/DragBox/index.vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const curPageName = ref<any>('');

/**
 * @desc 配置不展示的页面name
 */
const hidePageNameList = [
  'Index'
];

watch(() => route.name, () => {
  curPageName.value = route.name;
});

const dialogProps = ref<{
  show: boolean
  disable: boolean
}>({
  show: false,
  disable: false
});

const windowWidth = ref(window.innerWidth);
const windowHeight = ref(window.innerHeight);
const boxWidth = 75;
const right = boxWidth + 60;
const bottom = boxWidth + 100;

/**
 * @function
 * @desc ai对话操作
 */
const handleAIChartAction = (action: 'close' | 'show') => {
  if (action === 'close') {
    dialogProps.value.show = false;
  } else if (action === 'show' && !dialogProps.value.disable) {
    dialogProps.value.show = true;
  }
};

/**
 * @function
 * @desc 拖拽操作
 */
const handleDragAction = (action: 'isMoving' | 'isComplete') => {
  if (action === 'isMoving') {
    dialogProps.value.disable = true;
  } else if (action === 'isComplete') {
    setTimeout(() => {
      dialogProps.value.disable = false;
    }, 200);
  }
}

onMounted(() => {
  window.addEventListener('resize', () => {
    windowWidth.value = window.innerWidth;
    windowHeight.value = window.innerHeight;
  });
});
</script>
<script lang="ts">
export default { name: 'GlobalAIChart' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>