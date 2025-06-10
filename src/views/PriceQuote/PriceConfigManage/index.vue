<template>
  <ContentWrap>
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="配置默认报价参数" name="1">
        <ConfigPriceParamsForm />
      </el-collapse-item>
    </el-collapse>
  </ContentWrap>
</template>
<script lang="ts" setup>
import ConfigPriceParamsForm from './components/ConfigPriceParamsForm/index.vue';

const loading = ref(true);
const activeName = ref<string>('1');


</script>
