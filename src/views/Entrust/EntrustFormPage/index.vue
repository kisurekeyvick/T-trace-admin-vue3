<template>
  <div>
    <ContentWrap>
      <el-tabs 
        v-model="tabInfo.activeTab" 
        class="entrustForm-tabs"
        type="card"
        @tab-change="handleTabChange"
      >
        <el-tab-pane label="委托信息" name="entrustInfo" />
          <template v-if="tabInfo.action !== 'add'">
            <el-tab-pane label="方法因子" name="factorMethod">
              <EntrustFactorMethod 
                :action="tabInfo.action"
                :entrustRecord="entrustRecord"
                :factorMethodList="factorMethodList"
              />
            </el-tab-pane>
            <el-tab-pane label="测点配置" name="measurePoints">
              <MeasurePoints
                :action="tabInfo.action"
                :entrustRecord="entrustRecord"
                :customerRecord="customerRecord"
                :factorMethodList="factorMethodList"
              />
            </el-tab-pane>
          </template>
          <template v-if="tabInfo.action === 'view' && !businessKey">
            <el-tab-pane label="审批记录" name="bpmnRecord">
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
          :inBpmnView="businessKey ? true : false"
          @complete="handleCompleteEntrustInfo"
        />
      </template>
      <!-- <template v-else-if="tabInfo.activeTab === 'factorMethod'">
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
      </template> -->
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
  instrumentTypeOptions.value = getStrDictOptions(DICT_TYPE.Detection_Instrument_Type)
  projectCharacterOptions.value = getStrDictOptions(DICT_TYPE.Project_Character)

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

      /** 加载流程审批任务 */
      nextTick(() => {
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