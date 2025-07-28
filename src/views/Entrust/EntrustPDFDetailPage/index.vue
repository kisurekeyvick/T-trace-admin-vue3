<template>
  <div class="EntrustPDFDetailPage">
    <div class="EntrustPDFDetailPage-content">
      <ContentWrap>
        <EntrustPreview
          action="view"
          :entrustID="entrustID"
        />
      </ContentWrap>
    </div>

    <div class="footer">
      <el-button class="big-btn" @click="cancel">返回</el-button>
    </div>
  </div>
</template>
<script lang="ts" setup>
const router = useRouter();
import EntrustPreview from '@/views/Entrust/EntrustFormPage/components/EntrustPreview/index.vue';

const entrustID = ref<string>('');

const handleInit = () => {
  const { query } = router.currentRoute.value;
  const { id } = query as any;
  entrustID.value = id;
}

const cancel = () => {
  history.go(-1);
}

onMounted(() => {
  handleInit();
});
</script>
<script lang="ts">
export default { name: 'EntrustPDFDetailPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>