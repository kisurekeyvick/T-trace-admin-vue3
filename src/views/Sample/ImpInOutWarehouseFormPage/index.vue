<template>
  <ContentWrap>
    <el-divider content-position="left">
      <el-text class="mx-1" size="large">
        {{ actionRef === 'outWarehouse' ? '仪器出库' : '仪器入库' }}
      </el-text>
    </el-divider>

    <el-steps :active="active" finish-status="success" align-center>
      <el-step title="采样单扫码" :icon="Edit" />
      <el-step title="扫码枪扫描仪器设备" :icon="Edit" />
      <el-step title="确认并提交" :icon="Checked" />
    </el-steps>
    <div class="form-content">
      <template v-if="active === 0">
        <ScanSampleCode 
          @next="stepAction('next', 1)"
        />
      </template>
      <template v-else-if="active === 1">
        <ScanDeciceCode 
          @pre="stepAction('pre', 0)"
          @next="stepAction('next', 2)"
        />
      </template>
      <template v-else-if="active === 2">
        <FormSubmit 
          @pre="stepAction('pre', 1)"
          @next="stepAction('finish', -1)"
        />
      </template>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { Checked, Edit } from '@element-plus/icons-vue';
import { debounce } from "lodash-es";
import ScanDeciceCode from './components/ScanDeciceCode/index.vue';
import ScanSampleCode from './components/ScanSampleCode/index.vue';
import FormSubmit from './components/FormSubmit/index.vue';
import { setupScannerListener } from '@/utils/barcode-listener';


//扫码枪扫码监听取消函数
let removeBarCodeListener: (() => void) | undefined;

const router = useRouter();
const actionRef = ref<'outWarehouse' | 'inWarehouse' | ''>('');
const active = ref(0)

const updateByRouteQuery = () => {
  const { query } = router.currentRoute.value;
  const { action } = query as any;
  actionRef.value = action;
}

const stepAction = (action: 'pre' | 'next' | 'finish', activeValue: number) => {
  if (action === 'pre' || action === 'next') {
    active.value = activeValue;
  } else {
    /** 最后一步，提交数据 */
  }
}


onMounted(() => {
  updateByRouteQuery();
  removeBarCodeListener = setupScannerListener((code) => {
    console.log('扫码结果：', code);
  });
})

onBeforeUnmount(() => {
  removeBarCodeListener?.();
});


</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>