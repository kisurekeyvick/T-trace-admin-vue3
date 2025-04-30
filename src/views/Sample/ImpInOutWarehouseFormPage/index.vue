<template>
  <div>
    demo
  </div>
</template>
<script lang="ts" setup>
const router = useRouter();
const actionRef = ref<'outWarehouse' | 'inWarehouse' | ''>('');

const updateByRouteQuery = () => {
  const { query } = router.currentRoute.value;
  const { action } = query as any;
  actionRef.value = action;
}

onMounted(() => {
  updateByRouteQuery();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>