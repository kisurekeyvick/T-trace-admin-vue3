<template>
  <div class="GlobalAIChart">
    <template v-if="!hidePageNameList.includes(curPageName)">
      <DraggableBubble :size="60" @bubble-click="handleAIChartAction('show')">
        <div class="aiBtn-bg">
          <i class="iconfont icon-AIduihua" :style="{ fontSize: `55px` }"></i>
        </div>
      </DraggableBubble>
    </template>

    <template v-if="dialogProps.show">
      <AIChartDialog title="AI助理" @close="handleAIChartAction('close')" />
    </template>
  </div>
</template>
<script lang="ts" setup>
import AIChartDialog from "../AIChartDialog/index.vue";
import DraggableBubble from "@/components/DraggableBubble/index.vue";
import { useRoute } from "vue-router";

const route = useRoute();

const curPageName = ref<any>("");

/**
 * @desc 配置不展示的页面name
 */
const hidePageNameList = ["Index"];

watch(
  () => route.name,
  () => {
    curPageName.value = route.name;
  },
  { immediate: true }
);

const dialogProps = ref<{
  show: boolean;
}>({
  show: false,
});

/**
 * @function
 * @desc ai对话操作
 */
const handleAIChartAction = (action: "close" | "show") => {
  if (action === "close") {
    dialogProps.value.show = false;
  } else if (action === "show") {
    dialogProps.value.show = true;
  }
};
</script>
<script lang="ts">
export default { name: "GlobalAIChart" };
</script>
<style lang="scss">
@import url("./index.scss");
</style>
