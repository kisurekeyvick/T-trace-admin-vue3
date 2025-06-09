<template>
  <div>
    <ContentWrap>
      <el-tabs 
        v-model="tabInfo.activeTab" 
        class="entrustForm-tabs"
        @tab-change="handleTabChange"
      >
        <el-tab-pane label="委托信息" name="entrustInfo" />
        <template v-if="tabInfo.action !== 'add'">
          <el-tab-pane label="方法因子" name="factorMethod" />
          <el-tab-pane label="测点配置" name="measurePoints" />
        </template>
      </el-tabs>
    </ContentWrap>

    <div class="content" v-loading="loading">
      <template v-if="tabInfo.activeTab === 'entrustInfo'">
        <EntrustInfoForm 
          :entrustRecord="entrustRecord"
          :action="tabInfo.action"
          :disable="tabInfo.action === 'view'"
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
          :action="tabInfo.action"
          :entrustRecord="entrustRecord"
          :factorMethodList="factorMethodList"
        />
      </template>
      <template v-else-if="tabInfo.activeTab === 'measurePoints'">
        <MeasurePoints
          :action="tabInfo.action"
          :entrustRecord="entrustRecord"
          :customerRecord="customerRecord"
          :factorMethodList="factorMethodList"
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
import * as QuotedPriceMallApis from '@/api/quotedPrice/mallList/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import EntrustInfoForm from './components/EntrustInfoForm/index.vue';
import EntrustFactorMethod from './components/EntrustFactorMethod/index.vue';
import MeasurePoints from './components/MeasurePoints/index.vue';
import { getTestMainBody, loadEntrustDetail } from './config';
import type { IActiveTab, IOptions } from './config';

const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  businessKey?: string
}>();

const tabInfo = ref<{
  id: string
  action: 'add' | 'edit' | 'view',
  activeTab: IActiveTab
}>({
  id: '',
  action: 'add',
  activeTab: 'entrustInfo',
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

/** 委托单详情 */
const entrustRecord = ref<any>(null);
/** 客户信息 */
const customerRecord = ref<any>(null);
/** 合同信息 */
const contractRecord = ref<any>(null);
/** 报价单信息 */
const quotePriceRecord = ref<any>(null);


/** 已使用的方法因子列表 */
const factorMethodList = ref<any>([]);

/**
 * @function
 * @desc 完成保存委托信息
 */
const handleCompleteEntrustInfo = (id: string) => {
  if (id) {
    router.push(`/entrust/placeOrder/entrustForm?id=${id}&action=edit&activeTab=factorMethod`);
  } else {
    tabInfo.value.activeTab = 'factorMethod';
  }
}

/**
 * @function
 * @desc tab发生切换
 */
const handleTabChange = (tabName: string) => {
  // const { id, action } = tabInfo.value;
  // router.push(`/entrust/placeOrder/entrustForm?id=${id}&action=${action}&activeTab=${tabName}`);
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
 * @desc 加载
 */
const loadEntrustFactorMethods = (businessId: string) => {
  QuotedPriceMallApis.getFactorMethodByBussinessId({ businessId }).then(res => {
    if (Array.isArray(res)) {
      factorMethodList.value = res;
    }
  });
}

/**
 * @function
 * @desc 加载委托单信息
 */
const getEntrustDetail = () => {
  if (!tabInfo.value.id) {
    return;
  }

  const entrustId = tabInfo.value.id;
    loading.value = true;
    loadEntrustDetail(entrustId).then((res) => {
      const { entrustDetail, customerDetail, contractDetail, quotePriceDetail } = res;
      entrustRecord.value = entrustDetail;
      customerRecord.value = customerDetail;
      contractRecord.value = contractDetail;
      quotePriceRecord.value = quotePriceDetail;
      
      /** 加载方法因子 */
      loadEntrustFactorMethods(quotePriceDetail.id);
    }).finally(() => {
      loading.value = false;
    });
}

/**
 * @function
 * @desc 委托单详情/编辑的参数获取
 */
 const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { id, action, activeTab } = query as any;
  tabInfo.value = {
    id, action, activeTab
  };
}

/**
 * @function
 * @desc 应用于bpmn流程委托单预览
 */
const updateQueryParmasByProps = () => {
  const formId = props.businessKey;

  tabInfo.value = {
    id: formId || '', 
    action: 'view', 
    activeTab: 'entrustInfo',
  };
}

const updateQueryParams = () => {
  if (props.businessKey) {
    updateQueryParmasByProps();
  } else {
    updateQueryParamsByRouter();
  }
}

onMounted(() => {
  loading.value = true;
  updateQueryParams();
  loadDictData().then(() => {
    getEntrustDetail();
  }).finally(() => {
    loading.value = false;
  });
})
</script>
<script lang="ts">
export default { name: 'EntrustFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>