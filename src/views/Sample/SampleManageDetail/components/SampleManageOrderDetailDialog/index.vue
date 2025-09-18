<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1050"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="90px"
      label-position="top"
      v-loading="formProps.loading"
    >
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="采样日期:" prop="samplingDate">
            <el-date-picker
              v-model="formData.samplingDate"
              type="datetime"
              class="!w-350px"
              placeholder="请选择时间"
              format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采样人员:" required>
            <template v-if="sampleUserRef">
              <el-tag 
                class="elTagTaskItem"
                type="success"
                closable
                @close="handleUserAction('clear', 'sampleUser')"
              >{{ sampleUserRef?.nickname }}</el-tag>
            </template>

            <el-button 
              class="elTagTaskItem-editBtn"
              type="primary" 
              plain
              size="small"
              :icon="EditPen"  
              circle
              @click="handleUserAction('choose', 'sampleUser')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="审核人员:" required>
            <template v-if="auditUserRef">
              <el-tag 
                class="elTagTaskItem"
                type="success"
                closable
                @close="handleUserAction('clear', 'auditUser')"
              >{{ auditUserRef?.nickname }}</el-tag>
            </template>

            <el-button 
              class="elTagTaskItem-editBtn"
              type="primary" 
              plain
              size="small"
              :icon="EditPen"  
              circle
              @click="handleUserAction('choose', 'auditUser')"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <div class="tableList">
        <template v-if="multipleSelection.length > 1">
          <div class="tableList-operation">
            <el-button type="primary" @click="handleFactorMethodAction('merge')">合并</el-button>
          </div>
        </template>

        <el-table
          :data="detectionSampleTmpList"
          :width="850"
          @selection-change="handleSelectionChange"
          ref="multipleTableRef"
          border
        >
          <el-table-column align="left" type="selection" :selectable="selecMultipleTable" width="55" />
          <el-table-column align="left" min-width="650" show-overflow-tooltip label="方法因子" prop="sampleList">
            <template #default="scope">
              <template v-if="scope.row.isAll">
                全部
              </template>
              <template v-else>
                <template v-for="(sampleItem, index) in scope.row.sampleList" :key="index">
                  <el-tag class="elTag" effect="light" type="primary">
                    {{ sampleItem.product.detectionName }}
                    <el-divider direction="vertical" />
                    {{ sampleItem.detectionSampleCode }}
                  </el-tag>
                </template>
              </template>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="200" label="对应采样单" prop="templateMetaName" />
          <el-table-column 
            fixed="right"
            label="操作" 
            align="center" 
            prop="type"
            width="100"
          >
            <template #default="scope">
              <template v-if="!scope.row.isAll">
                <template v-if="scope.row.sampleList.length > 1">
                  <el-button link type="success" size="small" @click="handleFactorMethodAction('showSplit', scope.row)">
                    拆分
                  </el-button>
                </template>
                <el-button link type="success" size="small" @click="handleFactorMethodAction('showAdjust', scope.row)">
                  调整
                </el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
          placeholder="请输入备注"
          clearable
        />
      </el-form-item>
    </el-form>

    <template v-if="chooseUserProps.show">
      <ChooseUserDialog 
        :title="chooseUserProps.title"
        :choosedPerson="chooseUserProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleUserAction('close')"
        @complete="handleCompleteChooseUserDialog"
      />
    </template>

    <template v-if="splitFactorMethodProps.show">
      <FactorMethodSplitDialog 
        title="拆分"
        :record="splitFactorMethodProps.record"
        @close="handleFactorMethodAction('closeSplit')"
        @complete="handleFactorMethodAction('completeSplit', $event)"
      />
    </template>

    <template v-if="adjustFactorMethodProps.show">
      <FactorMethodAdjustDialog
        title="调整"
        :record="adjustFactorMethodProps.record"
        :sampleTempList="adjustFactorMethodProps.sampleTempList"
        @close="handleFactorMethodAction('closeAdjust')"
        @complete="handleFactorMethodAction('completeAdjust', $event)"
      />
    </template>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { useUserStore } from '@/store/modules/user';
import * as apis from '@/api/sample/order/index';
import * as MallApis from '@/api/quotedPrice/mallList/index';
import * as SampleTempApis from '@/api/data/dataSampleTemplate/index';
import { Plus, EditPen } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { ElTable } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import FactorMethodSplitDialog from '../FactorMethodSplitDialog/index.vue';
import FactorMethodAdjustDialog from '../FactorMethodAdjustDialog/index.vue';
import { getInitFormData, mergeArrayByIndexList, splitFactorMethod,
  formatDetectionSampleTmpList, formatGBSampleTmpList, formatRequestData
} from './config';
import type { IOptions, IFormData, ISampleTmpListItem, ISampleItem, IProductItem } from './config';
import { pick } from 'min-dash';
import { cloneDeep } from 'lodash-es';

const userStore = useUserStore();
const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  sampleTypeId: string
  recordList: any[]
  action: 'add' | 'edit'
  title: string
  flatSampleTypeOptions: any[]
  entrustData: any
}>();

console.log('props数据', props);

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  samplingDate: [{  required: true, message: '请选择采样日期', trigger: 'blur' }],
})
const formProps = ref<{ loading: boolean }>({
  loading: false
});

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}
const selecMultipleTable = (row: any) => !('-1').includes(row.uuid)

/** 采样人员信息 */
const sampleUserRef = ref<any>(null);
/** 审核人员信息 */
const auditUserRef = ref<any>(null);
/** 采样人员弹窗 */
const chooseUserProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
  userType: 'auditUser' | 'sampleUser'
}>({
  show: false,
  title: '',
  choosedPerson: [],
  userType: 'auditUser'
});

/** 【方法因子|采样模版】拆分 */
const splitFactorMethodProps = ref<{
  show: boolean; record: ISampleTmpListItem | null
}>({
  show: false, record: null
});

/** 【方法因子|采样模版】调整 */
const adjustFactorMethodProps = ref<{
  show: boolean;
  record: ISampleTmpListItem | null;
  sampleTempList: any[];
}>({
  show: false,
  record: null,
  sampleTempList: [],
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 检测因子-采样单 list */
const detectionSampleTmpList = ref<ISampleTmpListItem[]>([]);
/** 全局 - 采样模版 list（只会存在一个） */
const globalSampleTmpList = ref<any[]>([]);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 针对保管人员选择
 */
const handleUserAction = (action: 'clear' | 'choose' | 'close', userType?: 'auditUser' | 'sampleUser') => {
  if (action === 'clear') {
    /** 清空选择的人员 */
    if (userType === 'auditUser') {
      auditUserRef.value = null;
    } else if (userType === 'sampleUser') {
      sampleUserRef.value = null;
    }
  } else if (action === 'choose') {
    /** 人员选择 */
    const title = userType === 'auditUser' ? '审核人员选择' : '采样人员选择';
    const getChoosedPerson = () => {
      if (userType === 'auditUser') {
        return auditUserRef.value ? [auditUserRef.value] : [];
      } else {
        return sampleUserRef.value ? [sampleUserRef.value] : [];
      }
    };
    const choosedPerson = getChoosedPerson();
    chooseUserProps.value = {
      show: true,
      title,
      choosedPerson,
      userType: userType!
    };
  } else if (action === 'close') {
    /** 关闭人员选择 */
    chooseUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择保管人员
 */
const handleCompleteChooseUserDialog = (list) => {
  handleUserAction('close');
  const target = list[0];
  const result = {
    ...target,
    useDepartment: target.deptId,
    useDepartmentName: target.deptName,
    custodianUserIds: target.id
  };
  if (chooseUserProps.value.userType === 'auditUser') {
    auditUserRef.value = result;
  } else {
    sampleUserRef.value = result;
  }
}

/**
 * @function
 * @desc【方法因子|采样模版】操作
 */
const handleFactorMethodAction = (
  action: 'closeSplit' | 'showSplit' | 'completeSplit' | 'closeAdjust' | 'showAdjust' | 'completeAdjust' | 'merge',
  record?: any
) => {
  if (action === 'closeSplit') {
    /** 关闭拆分 */
    splitFactorMethodProps.value.show = false;
  } else if (action === 'showSplit') {
    /** 展示拆分 */
    splitFactorMethodProps.value = {
      show: true, record
    };
  } else if (action === 'completeSplit') {
    /** 完成拆分 */
    detectionSampleTmpList.value = splitFactorMethod({
      splitData: record,
      detectionSampleTmpList: cloneDeep(detectionSampleTmpList.value),
    });

    splitFactorMethodProps.value.show = false;
  } else if (action === 'merge') {
    /** 合并 */
    const templateMetaIdList = [...new Set(multipleSelection.value.map(i => i.templateMetaId))];
    if (templateMetaIdList.length > 1) {
      message.error('请选择相同的采样模版进行合并！');
    } else {
      detectionSampleTmpList.value = mergeArrayByIndexList({
        multipleSelection: cloneDeep(multipleSelection.value),
        detectionSampleTmpList: cloneDeep(detectionSampleTmpList.value),
      });
    }
  } else if (action === 'closeAdjust') {
    /** 关闭调整 */
    adjustFactorMethodProps.value.show = false;
  } else if (action === 'showAdjust') {
    /** 展示调整 */
    const sampleTempList = detectionSampleTmpList.value
      .map(item => ({ id: item.templateMetaId, name: item.templateMetaName, isAll: item.isAll }))
      .filter(item => item.id);
    const uniqueSampleTempList = Array.from(
      new Map(sampleTempList.map(item => [item.id, item])).values()
    );
    adjustFactorMethodProps.value = {
      show: true,
      record,
      sampleTempList: uniqueSampleTempList,
    };
  } else if (action === 'completeAdjust') {
    const { uuid } = adjustFactorMethodProps?.value?.record as any;
    const listItem = detectionSampleTmpList.value.find(item => item.uuid === uuid!);                                         
    listItem && Object.assign(listItem, {
      templateMetaId: record.id,                                                                     
      templateMetaName: record.name
    });

    adjustFactorMethodProps.value.show = false;
  }
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    if (!sampleUserRef.value) {
      message.warning('请选择采样人员');
      return;
    }

    if (!auditUserRef.value) {
      message.warning('请选择审核人员');
      return;
    }

    formProps.value.loading = true;

    const payload = formatRequestData({
      sampleTypeId: props.sampleTypeId,
      formData,
      sampleUserRef: sampleUserRef.value, 
      auditUserRef: auditUserRef.value,
      detectionSampleTmpList: detectionSampleTmpList.value,
      flatSampleTypeOptions: props.flatSampleTypeOptions,
      entrustData: props.entrustData
    });
    /**
     * todo
     */
    // const record: any = {};

    // const { detectionSampleCode, sampleTypeId } = record;
    // const { samplingDate, remark } = formData;
    // const { id: samplingPlanId, entrustContract } = props.samplePlanDetail;
    // const { projectCode, projectName, entrustOrganization, entrustOrganizationCustomerId,
    //   testedOrganizationCustomerId, testedOrganization
    // } = entrustContract;
    // const target = props.flatSampleTypeOptions.find(samp => samp.value === sampleTypeId);
    // const payload = {
    //   code: detectionSampleCode,
    //   ...pick(record, [
    //     'entrustContractId',
    //     'detectionId', 'detectionName', 'attribute', 'frequency', 'cycle',
    //     'sampleTypeId'
    //   ]),
    //   sampleTypeName: target?.label || '',
    //   samplingPlanId,

    //   ...props.action === 'add' && {
    //     samplingStatus: 0,
    //   },
    //   ...props.action === 'add' && {
    //     auditStatus: 0
    //   },

    //   projectCode,
    //   projectName,
    //   /** 委托单位 */
    //   entrustOrganizationCustomerId,
    //   entrustOrganization,
    //   /** 受测单位 */
    //   customerId: testedOrganizationCustomerId,
    //   customerName: testedOrganization,

    //   samplingDate: dayjs(samplingDate).format('YYYY-MM-DD HH:mm:ss'),
    //   samplingUserId: sampleUserRef.value.id,
    //   samplingUserName: sampleUserRef.value.nickname,
    //   auditorUserId: auditUserRef.value.id,
    //   auditorUserName: auditUserRef.value.nickname,
    //   remark
    // };

    const useApiFunc = props.action === 'add' ? apis.createSampleOrder({
        ...payload,
      }) : apis.updateSampleOrder({
        ...payload,
      });

    useApiFunc.then(res => {
      if (res) {
        message.success('保存成功');

        emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

/**
 * @function
 * @desc 根据方法因子查询对应模板
 */
const loadSampleTempateByFactorMethodIDS = () => {
  // productIds  /product/list?productIds=1,2,3
  const productIds = props.recordList.map(item => {
    return item.products.map(i => i.id);
  }).flat().join(',');
  
  MallApis.getSampleTempateByFactorMethodIDS(productIds).then(res => {
    if (res) {
      detectionSampleTmpList.value = formatDetectionSampleTmpList({
        res, recordList: cloneDeep(props.recordList)
      });
      detectionSampleTmpList.value.unshift(...cloneDeep(globalSampleTmpList.value));
    }
  });
}

/**
 * @function
 * @desc 样品类型查询出对应的模版
 */
const loadSampleTempateBySampleTypeID = () => {
  return new Promise((resolve) => {
    SampleTempApis.getSampleTempateBySampleTypeID({
      sampleTypeId: props.sampleTypeId
    }).then(res => {
      if (res) {
        globalSampleTmpList.value = formatGBSampleTmpList(res);
        resolve(res);
      }
    });
  });
}

/**
 * @function
 * @desc 初始换表单数据
 */
const handleInitFormData = () => {
  if (props.action === 'add') {
    /** 新增采样方案 */
    const { id, nickname } = userStore.getUser;
    const userInfo = { id, nickname };
    auditUserRef.value = { ...userInfo };
    sampleUserRef.value = { ...userInfo };
  }

  console.log('props.recordList', props.recordList)
}

onMounted(() => {
  handleInitFormData();
  loadSampleTempateBySampleTypeID().then(() => {
    loadSampleTempateByFactorMethodIDS();
  });
})
</script>
<script lang="ts">
export default { name: 'SampleManageOrderDetailDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>