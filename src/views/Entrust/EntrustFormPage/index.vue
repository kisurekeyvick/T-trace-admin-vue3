<template>
  <div>
    <ContentWrap>
      <el-tabs 
        v-model="tabInfo.activeTab" 
        class="entrustForm-tabs"
        type="card"
      >
        <el-tab-pane label="1.委托信息" name="entrustInfo" />
        <template v-if="tabInfo.action !== 'add' && entrustRecord">
          <el-tab-pane label="2.方法因子" name="factorMethod">
            <EntrustFactorMethod 
              :action="tabInfo.action"
              :entrustRecord="entrustRecord"
              :factorMethodList="factorMethodList"
              @onLoad="handleEntrustFactorMethodLoad"
              ref="entrustFactorMethodRef"
            />
          </el-tab-pane>
          <el-tab-pane label="3.测点配置" name="measurePoints">
            <MeasurePoints
              :action="tabInfo.action"
              :entrustRecord="entrustRecord"
              :customerRecord="customerRecord"
              :factorMethodInfo="cacheFactorMethodInfo"
              @onLoad="handleMeasurePointsLoad"
              ref="measurePointsRef"
            />
          </el-tab-pane>
          <el-tab-pane label="4.委托单预览" name="entrustReview" />
        </template>
        <template v-if="tabInfo.action === 'view' && !businessKey">
          <el-tab-pane label="5.审批记录" name="bpmnRecord">
            <el-scrollbar>
              <ProcessInstanceTaskList
                ref="processInstanceTaskListRef"
              />
            </el-scrollbar>
          </el-tab-pane>
        </template>
      </el-tabs>
    </ContentWrap>

    <div class="content" v-loading="loading">
      <div 
        class="EntrustInfoFormBox" 
        :class="[
          tabInfo.activeTab === 'entrustInfo' ? 'show' : 'hide'
        ]"
      >
        <EntrustInfoForm 
          :entrustRecord="entrustRecord"
          :action="tabInfo.action"
          :disable="tabInfo.action === 'view'"
          :instrumentTypeOptions="instrumentTypeOptions"
          :sampleTypeOptions="sampleTypeOptions"
          :detectionFactorptions="detectionFactorptions"
          :projectCharacterOptions="projectCharacterOptions"
          :testMainBodyOptions="testMainBodyOptions"
          :inBpmnView="businessKey ? true : false"
          ref="entrustInfoFormRef"
          @complete="handleCompleteEntrustInfo"
        />
      </div>

      <template v-if="tabInfo.activeTab === 'entrustReview'">
        <EntrustPreview
          :action="tabInfo.action"
          :entrustRecord="entrustRecord"
          :customerRecord="customerRecord"
          :factorMethodInfo="cacheFactorMethodInfo"
          @audit="handleAudit"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
/** 流程相关信息 */
import { BpmnProcessDefinitionKeyEnum, BpmnSealApplicationStepEnum,
  BpmnProcessList
} from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';
import * as ProcessInstanceApi from '@/api/bpm/processInstance';
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
/** 业务信息 */
import * as apis from '@/api/entrust/entrustList/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import * as DetectionFactorApis from '@/api/data/detectionFactor/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
// import * as QuotedPriceMallApis from '@/api/quotedPrice/mallList/index';
import { formatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import EntrustInfoForm from './components/EntrustInfoForm/index.vue';
import EntrustFactorMethod from './components/EntrustFactorMethod/index.vue';
import MeasurePoints from './components/MeasurePoints/index.vue';
import EntrustPreview from './components/EntrustPreview/index.vue';
import { loadEntrustDetailV2 } from './config';
import type { IActiveTab, IOptions } from './config';
import { cloneDeep } from 'lodash-es';

const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 表单ID */
  businessKey?: string
  queryInfo: {
    id: string
    taskId: string
    processDefinitionKey: BpmnProcessDefinitionKeyEnum | ''
  }
  /** 流程实例 */
  processDetail: any
  activityNodes: ProcessInstanceApi.ApprovalNodeInfo[]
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

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);
/** 基础详情 */
const entrustInfoFormRef = ref<any>(null);
/** 方法因子 */
const entrustFactorMethodRef = ref<any>(null);
/** 测点配置 */
const measurePointsRef = ref<any>(null);

/** 状态选项 */
const instrumentTypeOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);
const detectionFactorptions = ref<IOptions>([]);
/** 项目性质 */
const projectCharacterOptions = ref<IOptions>([]);
/** 受测主体 */
const testMainBodyOptions = ref<IOptions>([]);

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
/** 【缓存数据】方法因子 */
const cacheFactorMethodInfo = ref<{
  sampleTypeList: IOptions
  list: any[]
}>({
  sampleTypeList: [],
  list: []
});
/** 【缓存数据】测点配置 */
const cacheMeasurePointsInfo = ref<{
  list: any[]
}>({ list: [] });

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
 * @desc 方法因子加载完成，更新数据
 */
const handleEntrustFactorMethodLoad = (resData: any) => {
  const { sampleTypeList, list } = resData;
  cacheFactorMethodInfo.value = {
    sampleTypeList: cloneDeep(sampleTypeList || []),
    list: cloneDeep(list || [])
  };
}

/**
 * @function
 * @desc 测点配置加载完成，更新数据
 */
const handleMeasurePointsLoad = (resData: any) => {
  const { list } = resData;
  cacheMeasurePointsInfo.value = {
    list: cloneDeep(list || [])
  };
}

const handleAudit = () => {
  entrustInfoFormRef.value.onSave('audit');
}

/**
 * @function
 * @desc 加载基础词典相关信息数据
 */
const loadDictData = () => {
  instrumentTypeOptions.value = getStrDictOptions(DICT_TYPE.Detection_Instrument_Type);
  projectCharacterOptions.value = getStrDictOptions(DICT_TYPE.Project_Character);
  testMainBodyOptions.value = getStrDictOptions(DICT_TYPE.Entrust_Test_Main_Body);

  return new Promise((resolve, reject) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList({ pageNo: 1, pageSize: -1 }),
      DetectionFactorApis.getDetectionFactorList({ pageNo: 1, pageSize: -1 }),
    ]).then(res => {
      const [sampleTypeRes, detectionFactorRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      detectionFactorptions.value = detectionFactorRes.list.map(item => ({
        label: item.name,
        value: String(item.id)
      }));

      resolve('');
    });
  });
}

const loadBpmnTasks = (id: string) => {
  if (processInstanceTaskListRef.value) {
    processInstanceTaskListRef.value.onLoadTasks(id);
  }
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
    loadEntrustDetailV2(entrustId).then((res) => {
      const { entrustDetail, customerDetail, contractDetail, quotePriceDetail,
        factorMethod
      } = res;
      entrustRecord.value = entrustDetail;
      customerRecord.value = customerDetail;
      contractRecord.value = contractDetail;
      quotePriceRecord.value = quotePriceDetail;
      factorMethodList.value = factorMethod;

      nextTick(() => {
        /** 加载流程审批任务 */
        const { processInstanceId } = res;
        loadBpmnTasks(processInstanceId);
      });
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