<template>
  <ContentWrap>
    <Result 
      subTitle="页面正在跳转中..."
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import Result from '@/components/Result/index.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const skipUrl = () => {
  const path = router.resolve({ name: 'BpmProcessInstanceCreate', query: {
    groupKey: 'contract',
    bpmnKey: "SealApplication"
  } }).href;
  window.open(path, '_self');
}

onMounted(() => {
  skipUrl();
})
</script>
