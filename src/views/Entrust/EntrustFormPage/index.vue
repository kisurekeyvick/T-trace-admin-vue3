<template>
  <div>
    <ContentWrap>
      <el-tabs 
        v-model="tabInfo.activeTab" 
        class="entrustForm-tabs"
      >
        <el-tab-pane label="委托信息" name="entrustInfo" />
        <el-tab-pane label="方法因子" name="factorMethod" />
        <el-tab-pane label="测点配置" name="measurePoints" />
      </el-tabs>
    </ContentWrap>

    <div class="content">
      <template v-if="tabInfo.activeTab === 'entrustInfo'">
        <EntrustInfoForm 
          :record="{ id: tabInfo.id }"
          :action="tabInfo.action"
          :instrumentTypeOptions="instrumentTypeOptions"
          :sampleTypeOptions="sampleTypeOptions"
          :detectionFactorptions="detectionFactorptions"
          :projectCharacterOptions="projectCharacterOptions"
          :testMainBodyOptions="testMainBodyOptions"
          @complete="handleCompleteEntrustInfo"
        />
      </template>
      <template v-else-if="tabInfo.activeTab === 'factorMethod'">
        <EntrustFactorMethod 
          :record="{ id: tabInfo.id }"
          :action="tabInfo.action"
        />
      </template>
      <template v-else-if="tabInfo.activeTab === 'measurePoints'">
        <MeasurePoints 
          :record="{ id: tabInfo.id }"
          :action="tabInfo.action"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/entrust/entrustList/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import EntrustInfoForm from './components/EntrustInfoForm/index.vue';
import EntrustFactorMethod from './components/EntrustFactorMethod/index.vue';
import MeasurePoints from './components/MeasurePoints/index.vue';
import type { TabsPaneContext } from 'element-plus';
import { getTestMainBody } from './config';
import type { IActiveTab, IOptions } from './config';

const router = useRouter();

const tabInfo = ref<{
  id: string
  action: 'add' | 'edit' | 'view',
  activeTab: IActiveTab
}>({
  id: '',
  action: 'add',
  activeTab: 'entrustInfo'
});

/** 状态选项 */
const instrumentTypeOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);
const detectionFactorptions = ref<IOptions>([]);
/** 项目性质 */
const projectCharacterOptions = ref<IOptions>([]);
/** 受测主体 */
const testMainBodyOptions = ref<IOptions>(getTestMainBody())

/** 加载 */
const loading = ref<boolean>(false);

/**
 * @function
 * @desc 完成保存委托信息
 */
const handleCompleteEntrustInfo = (id: string) => {
  if (id) {
    router.push(`/entrust/entrustForm?id=${id}&action=edit&activeTab=factorMethod`);
  } else {
    tabInfo.value.activeTab = 'factorMethod';
  }
}

/**
 * @function
 * @desc 加载基础词典相关信息数据
 */
const loadDictData = () => {
  const instrumentPayload = {
    dictType: 'detection_instrument_type',
    pageNo: 1,
    pageSize: 50
  };

  const samplePayload = {
    pageNo: 1,
    pageSize: -1
  };

  const projectCharacterType = {
    dictType: 'project_character',
    pageNo: 1,
    pageSize: 50
  }

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      SampleTypeApis.getSampleTypeList(samplePayload),
      DetectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 }),
      DictDataApi.getDictDataPage(projectCharacterType),
    ]).then(res => {
      const [detectionRes, sampleTypeRes, detectionFactorRes, projectCharacterRes] = res;
      instrumentTypeOptions.value = detectionRes.list;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      detectionFactorptions.value = detectionFactorRes.list.map(item => ({
        label: item.name,
        value: String(item.id)
      }));
      projectCharacterOptions.value = projectCharacterRes.list;

      resolve('');
    });
  });
}

/**
 * @function
 * @desc 更新tab信息
 */
const updateTabInfoByRouteQuery = () => {
  const { query } = router.currentRoute.value;
  const { id, action, activeTab } = query as any;
  tabInfo.value = {
    id, action, activeTab
  };
}

onMounted(() => {
  loading.value = true;
  loadDictData().then(() => {
    updateTabInfoByRouteQuery();
  }).finally(() => {
    loading.value = false;
  })
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>