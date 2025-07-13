<template>
  <div class="PDFSealForm" v-loading="loading">
    <!-- 申请表单 -->
    <SealApplyForm 
      :title="title"
      :action="actionRef"
      :readable="disable"
      :inBpmnView="businessKey ? true : false"
      ref="formRef"
    />

    <template v-if="pdfInfo.showDownload">
      <!-- 只有电子印章才能下载 -->
      <div class="PDF-download">
        <!-- <el-button 
          :icon="Link" type="text" plain @click="handlePDFAction('download')">
          下载电子印章
        </el-button> -->
        <el-link
          :href="getFileFullPath(cacheFormData.postSealFilePath)"
          :download="cacheFormData.applyFileName"
          target="_blank"
          type="primary"
          :icon="Link"
          :disabled="!cacheFormData.postSealFilePath"
        >
          &nbsp;下载电子印章
        </el-link>
      </div>
    </template>
    <template v-else-if="pdfInfo.showEditPDF">
      <!-- PDF电子盖章(手动盖章) -->
      <div class="PDF-action">
        <el-button :icon="Stamp" class="big-btn" type="primary" @click="handlePDFAction('show')">点击盖章</el-button>
      </div>
      
      <el-dialog
        v-model="pdfInfo.dialogVisible"
        title="电子盖印处理"
        :fullscreen="true"
      >
        <PDFReviewForm
          :formId="formIdRef"
          @complete="handlePDFAction('complete')"
          @cancel="handlePDFAction('hide')"
          ref="PDFReviewFormRef"
        />

        <template #footer>
          <div class="dialog-footer"></div>
        </template>
      </el-dialog>
    </template>
    

    <!-- 非bpmn流程下，才能展示 -->
    <div class="footer" v-if="!businessKey">
      <el-button @click="handleCancel" class="big-btn">{{ disable ? '返回' : '取消' }}</el-button>
      
      <template v-if="actionRef !== 'view'">
        <!-- 普通编辑 -->
        <el-button @click="handleSaveForm('audit')" class="big-btn" type="primary">保存并发起审批</el-button>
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
/** 业务信息 */
import { Stamp, Link } from '@element-plus/icons-vue';
import SealApplyForm from './components/SealApplyForm/index.vue';
import PDFReviewForm from './components/PDFReviewForm/index.vue';
import * as apis from '@/api/contract/sealApply/index';
import { buildTitle } from './config';
import { cloneDeep } from 'lodash-es';
import { getFileFullPath, downloadFile } from '@/utils/common';

const message = useMessage();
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

/** 新增/编辑 */
const formRef = ref();
const actionRef = ref<'add' | 'edit' | 'view'>('add');
const formIdRef = ref<string>('');
const title = ref<string>('');
const disable = ref<boolean>(true);
const loading = ref<boolean>(false);
const cacheFormData = ref();

/** 流程信息 */
const processFinish = ref<boolean>(true);
/** pdf操作信息 */
const PDFReviewFormRef = ref();
const pdfInfo = ref<{
  showEditPDF: boolean
  disable: boolean
  dialogVisible: boolean
  showDownload: boolean
}>({
  showEditPDF: false,
  disable: false,
  dialogVisible: false,
  showDownload: false
});

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  history.go(-1);
}

/**
 * @function
 * @desc 保存
 */
const handleSaveForm = async (status?: string) => {
  const formData = await formRef?.value.onGetFormData();
  loading.value = true;
  const useApi = actionRef.value === 'add' ? 
    apis.createSealApply(formData) :
    apis.updateSealApply({
      ...formData,
      id: formRef.value
    });

  useApi.then(res => {
    if (res && status === 'audit') {
      message.success('发起审核成功');
      handleCancel();
    }
  }).finally(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc pdf操作
 * @param action 
 */
const handlePDFAction = (action: 'show' | 'complete' | 'hide' | 'download') => {
  if (action === 'show') {
    pdfInfo.value.dialogVisible = true;
  } else if (['hide', 'complete'].includes(action)) {
    pdfInfo.value.dialogVisible = false;
    if (action === 'complete') {
      laodFormData().then(() => {
        updatePDFInfo();
      });
    }
  } else if (action === 'download') {
    const { applyFileName, postSealFilePath } = cacheFormData.value;

    downloadFile({
      fileUrl: postSealFilePath,
      fileName: applyFileName,
      isRelativePath: true
    });
  }
}

/**
 * @function
 * @desc 加载表单数据
 */
const laodFormData = () => {
  if (formIdRef.value) {
    return new Promise((resolve) => {
      loading.value = true;
      apis.getSealApply(formIdRef.value).then(res => {
        if (res) {
          cacheFormData.value = cloneDeep(res);
          formRef.value.onInitFormData(res);

          resolve('')
        }
      }).finally(() => {
        loading.value = false;
      });
    })
  } else {
    return Promise.reject('');
  }
}

/**
 * @function
 * @desc 合同详情/编辑的参数获取
 */
const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';
  disable.value = ['view'].includes(actionRef.value);
}

/**
 * @function
 * @desc 【流程】更好些pdf的配置信息
 */
const updatePDFInfo = () => {
  if (!props.businessKey) {
    return;
  }

  const businessKey = props.businessKey;

  /** 判断流程是否结束 */
  const lastActivity = props.activityNodes[props.activityNodes.length - 1];
  /** 流程全部走完，并且审批成功 */
  const processComplete =
    NodeType.END_EVENT_NODE === lastActivity.nodeType && lastActivity.status !== -1;
  /** 没有todoTask，则认为流程完成了 */
  const isFinish = !props.processDetail.todoTask;
  processFinish.value = processComplete || isFinish;
  const inPDFProcess =
    props.processDetail.todoTask?.taskDefinitionKey ===
    BpmnSealApplicationStepEnum.ESealProcessing;

  /** 判断是否能够下载电子印章 */
  const getShowDownloadValue = () => {
    const { isESeal } = cacheFormData.value;
    if (!isESeal) {
      /** 非电子印章，则不展示下载入口 */
      return false;
    }

    /** 流程已完成或者处于盖章步骤，才展示 */
    return processFinish.value || inPDFProcess;
  }

  /** 是否展示电子印章 */
  const getCanEditPDF = () => {
    const { isESeal } = cacheFormData.value;
    if (
      !isESeal || isFinish
    ) {
      /** 非需要电子印章、或者流程结束、或者没有任务了，则不展示编辑电子印章入口 */
      return false;
    }

    return inPDFProcess && businessKey ? true : false;
  };

  pdfInfo.value = {
    showEditPDF: getCanEditPDF(),
    disable: isFinish,
    dialogVisible: false,
    showDownload: getShowDownloadValue()
  };
}

/**
 * @function
 * @desc 应用于bpmn流程合同单预览
 */
const updateQueryParmasByProps = () => {
  const businessKey = props.businessKey;
  actionRef.value = 'view';
  disable.value = true;
  formIdRef.value = businessKey || '';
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
  laodFormData().then(() => {
    updatePDFInfo();
  });
})
</script>
<script lang="ts">
export default { name: 'PDFSealFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>