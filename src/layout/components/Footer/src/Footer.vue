<script lang="ts" setup>
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import dayjs from 'dayjs';

// eslint-disable-next-line vue/no-reserved-component-names
defineOptions({ name: 'Footer' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('footer')

const appStore = useAppStore()

const title = computed(() => appStore.getTitle)

const year = dayjs().format('YYYY')
</script>

<template>
  <div :class="prefixCls">
    <span class="text-14px">Copyright ©{{ year }}-{{ title }}</span>
  </div>
</template>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-footer;

.#{$prefix-cls} {
  height: var(--app-footer-height);
  background: var(--app-content-bg-color);
  text-align: center;
  line-height: var(--app-footer-height);
  color: var(--el-text-color-placeholder);
  overflow: hidden;
  border-left: 2px solid #e6e8ee;
  border-top: 0;
  border-right: 0;
  border-bottom: 0;

  // 暗色模式
  &.dark {
    background: var(--el-bg-color);
  }
}
</style>
