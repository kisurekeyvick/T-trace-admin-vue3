<template>
  <div class="PriceCalculator">
    <div 
      class="PriceForm"
      :class="[
        readableRef ? 'readable': 'editable'
      ]"
    > 
      <template v-if="readableRef">
        <ContentWrap>
          <!-- 右侧抽屉固定展示 -->
          <LeftForm 
            :readable="true"
            :projectTypeOptions="projectTypeOptions"
            ref="LeftFormRef"
            @change="handleLeftFormChange"
          />
        </ContentWrap>
      </template>
      <template v-else>
        <ContentWrap>
          <!-- 右侧抽屉固定展示 -->
           <p>{{ showPanelName }}</p>
          <LeftForm 
            :readable="false"
            :projectTypeOptions="projectTypeOptions"
            ref="LeftFormRef"
            @change="handleLeftFormChange"
          />
        </ContentWrap>

        <el-drawer
          v-model="panelVisible"
          title="报价单配置"
          direction="rtl"
          :size="550"
        >
          <RightPanelForm 
            ref="RightPanelFormRef"
            :panelData="panelData"
            :showPanelName="showPanelName"
            @change="handleRightPanelFormChange"
          />
        </el-drawer>

        <template v-if="showPanelName === panelNameEnum.factor">
          <ChooseFactorDialog 
            title="因子选择"
            :panelData="panelData"
            @close="handleCloseFactorDialog"
            @complete="handleRightPanelFormChange"
          />
        </template>

        <!-- <ContentWrap>
          <RightPanelForm 
            ref="RightPanelFormRef"
            :panelData="panelData"
            :showPanelName="showPanelName"
            @change="handleRightPanelFormChange"
          />
        </ContentWrap> -->
      </template>
    </div>

    <div class="footer" v-if="!businessKey">
      <template v-if="readableRef">
        <!-- 只读状态 -->
        <el-button class="big-btn" type="primary" @click="handleCancel">返回报价记录</el-button>
      </template>
      <template v-else>
        <!-- 编辑状态 -->
        <el-button @click="handleCancel">取消</el-button>
        <template v-if="formStatus === 0">
          <el-button type="primary" plain class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
        </template>
        <el-button type="primary" @click="handleSave('audit')">保存并发起审批</el-button>
      </template>

      <div class="footer-price">
        本单报价金额（元）：
        <span class="price-value">{{ priceFormat(finalPrice) }}</span>
      </div>
    </div>
    <div v-else class="footer bpmnFooter">
      <!-- bpmn流程状态 -->
      <div class="bpmnFooter-price">
        本单报价金额（元）：
        <span class="price-value">{{ priceFormat(finalPrice) }}</span>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router';
import { usePriceStore } from '@/store/modules/price';
import * as apis from '@/api/quotedPrice/record/index';
import * as QuotedPriceConfigApis from '@/api/quotedPrice/config/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import { pick } from 'lodash-es';
import LeftForm from './components/LeftForm/index.vue';
import { panelNameEnum, payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import RightPanelForm from './components/RightPanelForm/index.vue';
import ChooseFactorDialog from './components/ChooseFactorDialog/index.vue';
import { priceFormat } from './config';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  businessKey?: string
}>();

/** price Store */
const priceStore = usePriceStore();

/** 实例 */
const LeftFormRef = ref<any>(null);
const RightPanelFormRef = ref(null);
const formStatus = ref<number>(0);

/** 新增/编辑 */
const actionRef = ref<string>('add');
const formIdRef = ref<string>('');
const copyFormIdRef = ref<string>('');
const readableRef = ref<boolean>(false);

/** 右侧展示的表单 */
const panelVisible = ref<boolean>(false);
const showPanelName = ref<panelNameEnum | null>(null)

/** 项目类型 */
const projectTypeOptions = ref<any[]>([]);

/** 
 * 表单panel所需要的数据
 */
const panelData = ref<any>(null);

/** 最终金额 */
const finalPrice = ref<number>(0);

/**
 * @function
 * @desc 左侧表单配置发生变化
 */
const handleLeftFormChange = (data: IChangePayload) => {
  const { action, payload } = data;
  if (
    action === payloadActionEnum.panelShow &&
    payload.panelName !== panelNameEnum.factor
  ) {
    /** 非报价的，走抽屉展示 */
    panelVisible.value = true;
    showPanelName.value = payload.panelName!;
    panelData.value = payload.panelData;
  } else if (
    action === payloadActionEnum.panelShow &&
    payload.panelName === panelNameEnum.factor) 
  {
    /** 报价，走弹窗逻辑 */
    panelVisible.value = false;
    showPanelName.value = payload.panelName!;
    panelData.value = payload.panelData;
  } else if (action === payloadActionEnum.priceUpdate) {
    /** 报价发生变化 */
    finalPrice.value = payload.value || 0;
  }
}

/**
 * @function
 * @desc 右侧表单发生变化
 */
const handleRightPanelFormChange = (data: IChangePayload) => {
  const { action, payload } = data;

  if (action === payloadActionEnum.rightPanelpositionUpdate) {
    /** 右侧表单发生变化 */
    const nextData = {
      source: panelData.value,
      value: payload.value
    };
    LeftFormRef.value && LeftFormRef.value.onUpdatePosition(nextData);

    nextTick(() => {
      panelVisible.value = false;
    });
  } else if (action === payloadActionEnum.rightPanelCategoryUpdate) {
    /** 分类发生变化 */
    const nextData = {
      source: panelData.value,
      value: payload.value
    };
    LeftFormRef.value && LeftFormRef.value.onUpdateCategory(nextData);

    nextTick(() => {
      panelVisible.value = false;
    });
  } else if (action === payloadActionEnum.rightPanelFactorUpdate) {
    showPanelName.value = null;

    /** 因子发生变化 */
    const nextData = {
      source: panelData.value,
      value: payload.value,
      productType: payload.productType
    };
    
    LeftFormRef.value && LeftFormRef.value.onUpdateFactor(nextData);
    nextTick(() => {
      panelVisible.value = false;
    });
  }
}

/**
 * @function
 * @desc 关闭选择因子
 */
const handleCloseFactorDialog = () => {
  showPanelName.value = null;
  panelVisible.value = false;
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  if (formIdRef.value) {
    apis.getQuotePriceDetail({ id: formIdRef.value }).then(res => {
      if (res) {
        formStatus.value = res.status;
        LeftFormRef.value && LeftFormRef.value.onInitFormData(res);
      }
    });
  } else if (copyFormIdRef.value) {
    apis.getQuotePriceDetail({ id: copyFormIdRef.value }).then(res => {
      if (res) {
        formStatus.value = 0;
        LeftFormRef.value && LeftFormRef.value.onInitFormData(res);
      }
    });
  }
  
}

/**
 * @function
 * @desc 新增情况下，加载默认报价单配置项
 */
const loadQuotedPriceConfig = () => {
  if (actionRef.value !== 'add') {
    return;
  }

  return new Promise((resolve) => {
    QuotedPriceConfigApis.getQuotePriceDetail().then(res => {
      if (res) {
        const formData = pick(res, [
            'travelPrice', 'expertReviewPrice', 'reportCompilationPrice', 'vat'
          ]);

        LeftFormRef.value && LeftFormRef.value.onInitOtherFormData(formData);
        resolve('');
      }
    });
  });
}

const launchPriceAudit = (res: any) => {
  let requestPromise = Promise.resolve('');
  if (actionRef.value === 'edit') {
    requestPromise = apis.submitQuotePrice({ id: formIdRef.value});
  } else {
    requestPromise = apis.submitQuotePrice({ id: res});
  }

  return requestPromise
}

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  router.push('/sale/priceQuote/priceRecordList');
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (status?: string) => {
  if (!LeftFormRef.value) {
    return;
  }

  const { finalFormData: formData } = await LeftFormRef.value.onGetFormData(status);

  const useApi = actionRef.value === 'add' ? 
    apis.createQuotePrice(formData) : 
    apis.updateQuotePrice({
      ...formData,
      id: formIdRef.value
    });
  useApi.then(res => {
    if (res) {
      message.success('保存成功');

      if (status === 'audit') {
        /** 保存并发起审批 */
        launchPriceAudit(res).then(() => {
          handleCancel();
        });
        return;
      }

      /** 草稿状态，就直接返回报价记录列表 */
      handleCancel();
    }
  });
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  const instrumentPayload = {
    dictType: 'project_type',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
    ]).then(res => {
      const [projectTypeRes] = res;
      projectTypeOptions.value = projectTypeRes.list.map(i => {
        return {
          ...i,
          value: Number(i.value)
        }
      });

      resolve('');
    });
  });
}

/**
 * @function
 * @desc 报价详情/编辑的参数获取
 */
const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId, copyFormId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';
  copyFormIdRef.value = copyFormId || '';
  readableRef.value = action === 'view';
}

/**
 * @function
 * @desc 应用于bpmn流程报价单预览
 */
const updateQueryParmasByProps = () => {
  const formId = props.businessKey;
  formIdRef.value = formId || '';
  actionRef.value = 'view';
  readableRef.value = true;
}

const updateQueryParams = () => {
  if (props.businessKey) {
    updateQueryParmasByProps();
  } else {
    updateQueryParamsByRouter();
  }
}

onMounted(() => {
  loadDictData();
  updateQueryParams();
  laodDetail();
  loadQuotedPriceConfig();

  /** 重置store */
  priceStore.updateCustomerToRightPanel(null);
})
</script>
<script lang="ts">
export default { name: 'PriceCalculator' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>