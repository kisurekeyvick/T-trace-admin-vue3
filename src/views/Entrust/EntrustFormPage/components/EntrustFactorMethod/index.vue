<template>
  <div class="EntrustFactorMethod">
    <ContentWrap>
      方法因子  demo
    </ContentWrap>
  </div>
</template>
<script lang="ts" setup>
const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit' | 'view'
}>();

</script>
<script lang="ts">
export default { name: 'EntrustFactorMethod' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>