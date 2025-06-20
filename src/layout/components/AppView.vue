<script lang="ts" setup>
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useAppStore } from '@/store/modules/app'
import { Footer } from '@/layout/components/Footer'

defineOptions({ name: 'AppView' })

const appStore = useAppStore()

const layout = computed(() => appStore.getLayout)

const fixedHeader = computed(() => appStore.getFixedHeader)

const footer = computed(() => appStore.getFooter)

const tagsViewStore = useTagsViewStore()

const getCaches = computed((): string[] => {
  return tagsViewStore.getCachedViews
})

const tagsView = computed(() => appStore.getTagsView)

//region 无感刷新
const routerAlive = ref(true)
// 无感刷新，防止出现页面闪烁白屏
const reload = () => {
  routerAlive.value = false
  nextTick(() => (routerAlive.value = true))
}
// 为组件后代提供刷新方法
provide('reload', reload)
//endregion
</script>

<template>
  <section
    class="app-content-wrapper"
    :class="{
      'has-footer': footer
    }"
  >
    <router-view v-if="routerAlive">
      <template #default="{ Component, route }">
        <keep-alive :include="getCaches">
          <component :is="Component" :key="route.fullPath" />
        </keep-alive>
      </template>
    </router-view>
  </section>
  <Footer v-if="footer" />
</template>

<style lang="scss" scoped>
.app-content-wrapper {
  padding: var(--app-content-padding);
  width: 100%;
  background-color: var(--app-content-bg-color);
  border-left: 2px solid #e6e8ee;
  box-shadow: none;
  min-width: 800px;

  &.has-footer {
    min-height: calc(
      100vh - var(--top-tool-height) - var(--tags-view-height) - var(--app-footer-height)
    );
    padding-bottom: 0;
  }

  // 暗色模式兼容
  :global(html.dark) & {
    background-color: var(--el-bg-color);
  }
}
</style>