<template>
  <div class="ContractForm" v-loading="loading">
    <ContractForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      :sampleCategoryOptions="sampleCategoryOptions"
      ref="formRef"
    />

    <!-- 非bpmn流程下，才能展示 -->
    <div class="footer" v-if="!businessKey">
      <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
      
      <template v-if="isEdit">
        <!-- 普通编辑 -->
        <el-button type="primary" class="big-btn" @click="handleSave('draft')">保存草稿</el-button>
        <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button>
      </template>
      <template v-else-if="isEontractAlteration">
        <!-- 合同变更 -->
        <el-button type="primary" class="big-btn" @click="handleContractAlterationSave()">保存变更</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { useRouter } from 'vue-router';
import * as apis from '@/api/contract/contractList/index';
import * as ContractAlterationApis from '@/api/contract/contractAlteration/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import ContractForm from '@/views/Contract/ContractFormPage/components/ContractForm/index.vue';
import { buildTitle } from './config';
import { cloneDeep, omit } from 'lodash-es';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
  /** 流程实例 */
  businessKey?: string
  bpmnAction: 'view' | 'alterationView'
}>();

/** 新增/编辑 */
const actionRef = ref<'add' | 'edit' | 'view' | 'alterationView' | 'contractAlteration'>('add');
const formIdRef = ref<string>('');
const copyFormIdRef = ref<string>('');
const historyIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);
/** 样品类别 */
const sampleCategoryOptions = ref<any>([])

/** 缓存当前的合同详情数据 */
const cahceHistoryContract = ref<any>(null);
/** 是否为普通编辑 */
const isEdit = ref<boolean>(false);
/** 是否为合同变更编辑 */
const isEontractAlteration = ref<boolean>(false);

/** 实例 */
const formRef = ref<any>(null);

const loading = ref<boolean>(false);

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  // router.push('/sale/contract/contractListManage');
  history.go(-1);
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
  SampleTypeApis.getSampleTypeList({ pageNo: 1, pageSize: -1 }).then((res) => {
    sampleCategoryOptions.value = formatSampleTypeTree(res.list).map(i => ({
      ...i,
      value: i['label'],
    }));
  });

  if (formIdRef.value) {
    loading.value = true;
    apis.getContractDetail({ id: formIdRef.value }).then(res => {
      if (res) {
        cahceHistoryContract.value = cloneDeep(res);
        formRef.value && formRef.value.onInitFormData(res);
      }
    }).finally(() => {
      loading.value = false;
    });
  } else if (copyFormIdRef.value) {
    // loading.value = true;
    // apis.getContractDetail({ id: copyFormIdRef.value }).then(res => {
    //   if (res) {
    //     cahceHistoryContract.value = cloneDeep(res);
    //     formRef.value && formRef.value.onInitFormData(res);
    //   }
    // }).finally(() => {
    //   loading.value = false;
    // });
  } else if (historyIdRef.value) {
    loading.value = true;
    ContractAlterationApis.getContractHostoryDetail({ id: historyIdRef.value }).then(res => {
      if (res) {
        cahceHistoryContract.value = cloneDeep(res);
        formRef.value && formRef.value.onInitFormData(res);
      }
    }).finally(() => {
      loading.value = false;
    });
  }
}

/**
 * @function
 * @desc 合同变更
 */
const handleContractAlterationSave = async () => {
  const formData = await formRef?.value.onGetFormData();
  loading.value = true;
  ContractAlterationApis.createContractHostory({
    ...omit(formData, ['orderDate']),
    contractId: Number(formIdRef.value)
  }).then(res => {
    if (res) {
      message.success('变更保存成功');
      history.go(-1);
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (status?: string) => {
  console.log('formRef?.value', formRef?.value)

  const formData = await formRef?.value.onGetFormData();
  debugger
  loading.value = true;
  const useApi = actionRef.value === 'add' ? 
    apis.createContract(formData) : 
    apis.updateContract({
      ...omit(formData, ['orderDate']),
      // orderDate: cahceHistoryContract.value.orderDate ? cahceHistoryContract.value.orderDate : `${new Date(dayjs().format('YYYY-MM-DD')).getTime()}`,
      id: Number(formIdRef.value)
    });
    
  useApi.then(res => {
    if (res) {
      if (res && status === 'audit') {
        /** 保存之后，立即发起上级审核 */
        apis.submitContract({
          id: res
        }).then(resData => {
          if (resData) {
            message.success('发起审核成功');
            handleCancel();
          }
        });
      } else {
        /** 保存草稿 */
        message.success('保存成功');
        handleCancel();
      }
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 合同详情/编辑的参数获取
 */
const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId, copyFormId, historyId } = query as any;
  formIdRef.value = formId || '';
  copyFormIdRef.value = copyFormId || '';
  actionRef.value = action || 'add';
  historyIdRef.value = historyId || '';
  disable.value = ['alterationView', 'view'].includes(actionRef.value);

  isEontractAlteration.value = actionRef.value === 'contractAlteration';
  isEdit.value = (!['contractAlteration', 'view', 'alterationView'].includes(actionRef.value)); //(actionRef.value !== 'contractAlteration' && actionRef.value !== 'view');
}

/**
 * @function
 * @desc 应用于bpmn流程合同单预览
 */
const updateQueryParmasByProps = () => {
  const businessKey = props.businessKey;
  actionRef.value = props.bpmnAction;
  disable.value = true;
  if (props.bpmnAction === 'alterationView') {
    historyIdRef.value = businessKey || '';
  } else {
    formIdRef.value = businessKey || '';
  }
}

const updateQueryParams = () => {
  if (props.businessKey) {
    updateQueryParmasByProps();
  } else {
    updateQueryParamsByRouter();
    title.value = buildTitle(actionRef.value);
  }
}

onMounted(() => {
  updateQueryParams();

  laodDetail();
})
</script>
<script lang="ts">
export default { name: 'ContractFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>