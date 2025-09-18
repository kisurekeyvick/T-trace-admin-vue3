<template>
  <div class="EntrustInfoForm" v-loading="loading">
    <ContentWrap>
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRule"
        :disabled="disable"
        label-width="160px"
      >
        <el-form-item label="关联合同:" required>
          <template v-if="disable">
            <!-- 只读状态 -->
            <el-tag 
              class="elTagTaskItem"
              type="success"
              :closable="false"
              @click="navigatePriceOrderDetail()"
            >
              <el-icon><Link /></el-icon>
              {{ contractRef?.name }}
            </el-tag>
          </template>
          <template v-else>
            <!-- 编辑状态 -->
            <template v-if="contractRef">
              <el-tag 
                class="elTagTaskItem"
                type="success"
                :closable="disable ? false : true"
                @close="handleContractAction('clear')"
              >{{ contractRef?.name }}</el-tag>
            </template>

            <el-button 
              v-if="!disable"
              class="elTagTaskItem-editBtn"
              type="primary" 
              plain
              size="small"
              :icon="EditPen"  
              circle
              @click="handleContractAction('choose')"
            />
          </template>
        </el-form-item>

        <el-row :gutter="24">
          <el-col :sm="12">
            <el-form-item label="项目性质:" prop="type">
              <el-select 
                v-model="formData.type" clearable class="!w-240px" placeholder="请选择">
                <el-option
                  v-for="dict in projectCharacterOptions"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :sm="12">
            <el-form-item label="受测主体:" prop="subject">
              <el-select 
                v-model="formData.subject" clearable class="!w-240px" placeholder="请选择">
                <el-option
                  v-for="dict in testMainBodyOptions"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :sm="12" v-if="businessUserRef" >
            <el-form-item label="业务员:">
              <span>{{ businessUserRef.businessUserName }}</span>

              <!-- <template >
                <el-tag 
                  class="elTagTaskItem"
                  type="success"
                  closable="false"
                  @close="handleAcceptedUserAction('clear')"
                >{{ businessUserRef?.businessUserName }}</el-tag>
              </template>

              <el-button 
                class="elTagTaskItem-editBtn"
                type="primary" 
                plain
                size="small"
                :icon="EditPen"  
                circle
                @click="handleAcceptedUserAction('choose')"
              /> -->
            </el-form-item>
          </el-col>
        </el-row>

        <div v-if="contractRef?.customerInfo">
          <el-divider content-position="left">委托单位基本信息</el-divider>

          <el-form-item label="委托单位名称:" prop="name">
            <span>{{ contractRef?.customerInfo?.entrustOrganization }}</span>
          </el-form-item>
          <el-form-item label="委托单位地址:" prop="name">
            <span>{{ contractRef?.customerInfo?.entrustOrganizationAddress }}</span>
          </el-form-item>
          <el-form-item label="委托人:" prop="name">
            <span>{{ contractRef?.customerInfo?.entrustContacts }}</span>
          </el-form-item>
          <el-form-item label="联系电话:" prop="name">
            <span>{{ contractRef?.customerInfo?.entrustContactsPhone }}</span>
          </el-form-item>
          <el-form-item label="传真:" prop="name">
            <span>{{ contractRef?.customerInfo?.entrustFax }}</span>
          </el-form-item>
        </div>

        <div>
          <el-divider content-position="left">受测单位基本信息</el-divider>

          <el-form-item label="受测单位名称:" required>
            <template v-if="underTestCustomerRef">
              <el-tag 
                class="elTagTaskItem"
                type="success"
                :closable="disable ? false : true"
                @close="handleUnderTestCustomerAction('clear')"
              >{{ underTestCustomerRef?.name }}</el-tag>
            </template>

            <el-button 
              v-if="!disable"
              class="elTagTaskItem-editBtn"
              type="primary" 
              plain
              size="small"
              :icon="EditPen"  
              circle
              @click="handleUnderTestCustomerAction('choose')"
            />
          </el-form-item>
          <template v-if="underTestCustomerRef">
            <el-form-item label="受测单位地址:" prop="name">
              <span>{{ underTestCustomerRef?.address }}</span>
            </el-form-item>
          </template>
        </div>

        <div>
          <el-divider content-position="left">大环境信息</el-divider>
          
          <el-row :gutter="24">
            <el-col :sm="12">
              <el-form-item label="质控要求:" prop="qualityControlRequirements">
                <el-select 
                  v-model="formData.qualityControlRequirements" clearable class="!w-240px" placeholder="请选择">
                  <el-option
                    v-for="dict in qualityDemandOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :sm="12">
              <el-form-item label="是否添加评价标准:" prop="addEvaluateStandard">
                <el-select 
                  v-model="formData.addEvaluateStandard" clearable class="!w-240px" placeholder="请选择">
                  <el-option
                    v-for="dict in isBoolOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :sm="12">
              <el-form-item label="是否合同评审:" prop="contractReview">
                <el-select 
                  v-model="formData.contractReview" clearable class="!w-240px" placeholder="请选择">
                  <el-option
                    v-for="dict in isBoolOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :sm="12">
              <el-form-item label="评价标准:" prop="name">
                --暂无--
              </el-form-item>
            </el-col>
            <el-col :sm="12">
              <el-form-item label="采样方案:" prop="name">
              --暂无--
            </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="备注（详细需求）:" prop="remark">
            <el-input 
              v-model="formData.remark"
              :rows="5"
              type="textarea"
              clearable
              placeholder="请输入备注"
            />
          </el-form-item>

          <el-row :gutter="24">
            <el-col :sm="12">
              <el-form-item label="委托日期:" prop="entrustDate">
                <el-date-picker
                  v-model="formData.entrustDate"
                  @change="handleEntrustDateChange"
                  type="datetime"
                  class="!w-350px"
                  placeholder="请选择时间"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>

            <el-col :sm="12">
              <el-form-item label="委托审核日期:" prop="entrustAuditDate">
                <el-date-picker
                  v-model="formData.entrustAuditDate"
                  type="datetime"
                  class="!w-350px"
                  placeholder="请选择时间"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>

            <el-col :sm="12">
              <el-form-item label="计划采样日期:" prop="planSamplingDate">
                <el-date-picker
                  v-model="formData.planSamplingDate"
                  type="datetime"
                  class="!w-350px"
                  placeholder="请选择时间"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>

            <el-col :sm="12">
              <el-form-item label="计划采样完成日期:" prop="planSamplingCompleteDate">
                <el-date-picker
                  v-model="formData.planSamplingCompleteDate"
                  type="datetime"
                  class="!w-350px"
                  placeholder="请选择时间"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>

            <el-col :sm="12">
              <el-form-item label="实验室计划完成日期:" prop="laboratoryPlanCompleteDate">
                <el-date-picker
                  v-model="formData.laboratoryPlanCompleteDate"
                  type="datetime"
                  class="!w-350px"
                  placeholder="请选择时间"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>

            <el-col :sm="12">
              <el-form-item label="计划完成日期:" prop="planCompleteDate">
                <el-date-picker
                  v-model="formData.planCompleteDate"
                  type="datetime"
                  class="!w-350px"
                  placeholder="请选择时间"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="采样方式:" prop="samplingType">
            <el-radio-group v-model="formData.samplingType" class="ml-4">
              <el-radio label="1" size="large">委托方送样</el-radio>
              <el-radio label="2" size="large">承检方采样</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="样品处理方式:" prop="samplingHandleType">
            <el-radio-group v-model="formData.samplingHandleType" class="ml-4">
              <el-radio label="1" size="large">委托方取回</el-radio>
              <el-radio label="2" size="large">承检方处理</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="报告形式:" prop="reportType">
            <el-radio-group 
              v-model="formData.reportType" 
              @change="reportTypeChange"
              class="ml-4"
            >
              <el-radio label="1" size="large">书面报告</el-radio>
              <el-radio label="2" size="large">电子媒体</el-radio>
              <el-radio label="3" size="large">传真</el-radio>
            </el-radio-group>
          </el-form-item>

          <template v-if="formData.reportType === '1'">
            <el-form-item label="报告数量:" prop="reportNumber">
              <el-input-number
                v-model="formData.reportNumber"
                :min="1"
                :max="10"
                controls-position="right"
              />
            </el-form-item>
          </template>

          <el-form-item label="保密和保护所有权要求:" prop="ownershipRequirementsType">
            <el-radio-group 
              v-model="formData.ownershipRequirementsType"
              @change="ownershipRequirementsTypeChange"
            >
              <el-radio label="1" size="large">遵照承检方有关规定</el-radio>
              <el-radio label="2" size="large">委托方要求</el-radio>
            </el-radio-group>
          </el-form-item>

          <template v-if="formData.ownershipRequirementsType === '2'">
            <el-form-item label="委托方要求描述:" prop="ownershipRequirementsContent">
              <el-input 
                v-model="formData.ownershipRequirementsContent"
                :rows="5"
                type="textarea"
                clearable
                placeholder="请输入委托方要求"
              />
            </el-form-item>
          </template>

          <el-form-item label="其他要求:" prop="otherRequirementsContent">
            <el-input 
              v-model="formData.otherRequirementsContent"
              :rows="5"
              type="textarea"
              clearable
              placeholder="请输入其他要求"
            />
          </el-form-item>

          <el-form-item label="备注:" prop="remark">
            <el-input 
              v-model="formData.remark"
              :rows="5"
              type="textarea"
              clearable
              placeholder="请输入备注"
            />
          </el-form-item>
        </div>
      </el-form>
    </ContentWrap>

    <template v-if="chooseContractProps.show">
      <ContractChooseDialog 
        :title="chooseContractProps.title"
        :choosedContract="chooseContractProps.choosedContract"
        :query="{status: 25}"
        @close="handleContractAction('close')"
        @complete="handleCompleteChooseContract"
      />
    </template>

    <template v-if="chooseCustomerProps.show">
      <ChooseCustomerDialog 
        :title="chooseCustomerProps.title"
        :choosedCustomer="chooseCustomerProps.choosedCustomer"
        :canAddCustomer="true"
        @close="handleUnderTestCustomerAction('close')"
        @complete="handleCompleteChooseCustomer"
      />
    </template>

    <template v-if="chooseAcceptedUserProps.show">
      <ChooseUserDialog 
        :title="chooseAcceptedUserProps.title"
        :choosedPerson="chooseAcceptedUserProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleAcceptedUserAction('close')"
        @complete="handleCompleteAcceptedUser"
      />
    </template>

    <template v-if="!inBpmnView">
      <div class="footer">
        <el-button class="big-btn" @click="cancel">返回</el-button>
        <template v-if="action !== 'view'">
          <el-button class="big-btn" type="primary" @click="handleSave('draft')">保存并下一步</el-button>
          <!-- <el-button type="primary" class="big-btn" @click="handleSave('audit')">保存并发起审批</el-button> -->
        </template>
      </div>
    </template>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { Plus, EditPen, Link } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/entrust/entrustList/index';
import { cloneDeep, omit } from 'lodash-es';
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import { useUserStore } from '@/store/modules/user';
import type { IOptions, IFormData } from './config';
import { getInitFormData, getBoolOptions, formatResponseData,
  getQualityDemandOptions, formatRequestData, formatChoosedContract } from './config';

const message = useMessage();
const router = useRouter();
const userStore = useUserStore();

/** 传递的参数 */
const props = defineProps<{
  entrustRecord: any
  action: 'add' | 'edit' | 'view'
  inBpmnView: boolean
  disable: boolean
  instrumentTypeOptions: IOptions
  sampleTypeOptions: IOptions
  detectionFactorptions: IOptions
  projectCharacterOptions: IOptions
  testMainBodyOptions: IOptions
}>();

/** 选择合同 */
const contractRef = ref<any>(null); 
const chooseContractProps = ref<{
  show: boolean
  title: string
  choosedContract: any,
}>({
  show: false,
  title: '',
  choosedContract: null,
});

/** 选择受测客户弹窗 */
const underTestCustomerRef = ref<any>(null); 
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
});

/** 选择受理人弹窗 */
const businessUserRef = ref<any>(null)
const chooseAcceptedUserProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  choosedPerson: [],
});

/** 表单数据 */
const isBoolOptions = ref<IOptions>(getBoolOptions());
const qualityDemandOptions = ref<IOptions>(getQualityDemandOptions());
const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  qualityControlRequirements: [{  required: true, message: '请选择', trigger: 'blur' }], 
  addEvaluateStandard: [{  required: true, message: '请选择', trigger: 'blur' }], 
  contractReview: [{  required: true, message: '请选择', trigger: 'blur' }], 
  entrustDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  entrustAuditDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  planSamplingDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  planSamplingCompleteDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  laboratoryPlanCompleteDate: [{  required: true, message: '请选择时间', trigger: 'blur' }],
});

const loading = ref<boolean>(false);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  router.push('/entrust/placeOrder/entrustListManage');
}

/**
 * @function
 * @desc 委托日期发生改变
 * @param event 
 */
const handleEntrustDateChange = (event: any) => {
  Object.assign(formData.value, {
    /** 委托审核日期 */
    entrustAuditDate: event,
    /** 计划采样日期 */
    planSamplingDate: event,
    /** 计划采样完成日期 */
    planSamplingCompleteDate: event,
    /** 实验室计划完成日期 */
    laboratoryPlanCompleteDate: dayjs(event).add(11, 'day'),
    /** 计划完成日期 */
    planCompleteDate: event
  });
}

/**
 * @function
 * @desc 跳转到合同详情
 */
 const navigatePriceOrderDetail = () => {
  const path = router.resolve({ name: 'ContractFormPage', query: {
    action: 'view',
    formId: contractRef.value['id']
  } }).href;

  window.open(path, '_blank');
}

/**
 * @function
 * @desc 针对选择的被测用户做操作
 */
const handleUnderTestCustomerAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    underTestCustomerRef.value = null;
  } else if (action === 'choose') {
    /** 选择客户 */
    chooseCustomerProps.value = {
      show: true,
      title: '被测单位选择',
      choosedCustomer: cloneDeep(underTestCustomerRef.value)
    };
  } else if (action === 'close') {
    /** 关闭选择客户 */
    chooseCustomerProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成客户选择
 */
const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleUnderTestCustomerAction('close');
  underTestCustomerRef.value = {
    ...choosedCustomerValue,
    location: choosedCustomerValue.address
  };
}

/**
 * @function
 * @desc 针对选择关联的操作
 */
const handleContractAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清除选择的合同 */
    contractRef.value = null;
  } else if (action === 'choose') {
    /** 开始选择合同 */
    chooseContractProps.value = {
      show: true,
      title: '合同选择',
      choosedContract: contractRef.value || null
    };
  } else if (action === 'close') {
    /** 取消选择合同 */
    chooseContractProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择合同
 */
const handleCompleteChooseContract = async(contractInfo) => {
  handleContractAction('close');
  if (contractInfo) {
    const nextContractData = await formatChoosedContract(contractInfo);
    businessUserRef.value = {
      ...nextContractData['businessUserInfo']
    };
    contractRef.value = cloneDeep({
      ...omit(nextContractData, ['businessUserInfo'])
    });
  }
}

/**
 * @function
 * @desc 针对受理人操作
 */
const handleAcceptedUserAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清除选择的业务员 */
    businessUserRef.value = null;
  } else if (action === 'choose') {
    /** 开始选择业务员 */
    chooseAcceptedUserProps.value = {
      show: true,
      title: '业务员选择',
      choosedPerson: businessUserRef.value ? [businessUserRef.value] : []
    };
  } else if (action === 'close') {
    /** 取消选择业务员 */
    chooseAcceptedUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择受理人
 */
const handleCompleteAcceptedUser = (acceptedUserInfo) => {
  handleAcceptedUserAction('close');
  if (Array.isArray(acceptedUserInfo) && acceptedUserInfo.length > 0) {
    console.log('acceptedUserInfo', acceptedUserInfo)
    businessUserRef.value = acceptedUserInfo[0];
  }
}

/**
 * @function
 * @desc 保密和保护所有权要求 发生变化
 */
const ownershipRequirementsTypeChange = () => {
  formData.value.ownershipRequirementsContent = '';
}

/**
 * @function
 * @desc 报告形式 发生变化
 */
const reportTypeChange = () => {
  formData.value.reportNumber = undefined;
}

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  return new Promise((resolve, reject) => {
    if (!contractRef.value) {
      message.warning('请选择关联合同!');
      reject('');
      return;
    }

    if (!underTestCustomerRef.value) {
      message.warning('请选择受测单位');
      reject('');
      return;
    }

    if (!businessUserRef.value) {
      message.warning('请选择受理人');
      reject('');
      return;
    }

    formRef.value?.validate((valid) => {
      if (!valid) {
        return;
      }

      const { businessUserId, businessUserName } = businessUserRef.value

      const { entrustDate, entrustAuditDate, planSamplingDate, planSamplingCompleteDate,
        laboratoryPlanCompleteDate, planCompleteDate
      } = formData.value;
      const payload = {
        ...formatRequestData({
          contractRef: contractRef.value,
          underTestCustomerRef: underTestCustomerRef.value
        }),
        businessUserId,
        businessUserName,
        entrustDate: dayjs(entrustDate).valueOf(),
        entrustAuditDate: dayjs(entrustAuditDate).valueOf(),
        planSamplingDate: dayjs(planSamplingDate).valueOf(),
        planSamplingCompleteDate: dayjs(planSamplingCompleteDate).valueOf(),
        laboratoryPlanCompleteDate: dayjs(laboratoryPlanCompleteDate).valueOf(),
        planCompleteDate: dayjs(planCompleteDate).valueOf(),
      };

      const finalResult = {
        ...formData.value,
        ...payload
      }

      resolve(finalResult);
    });
  })
}

/**
 * @function
 * @desc 保存草稿
 */
const saveDraft = (payload) => {
  return new Promise((resolve) => {
    loading.value = true;

    const useApi = props.action === 'edit' ? apis.updateEntrust({
      id: props.entrustRecord.id,
      ...payload
    }) : apis.createEntrust({
      ...payload
    });

    useApi.then(res => {
      if (res) {
        resolve(res)
      }
    }).finally(() => {
      loading.value = false;
    });
  });
}

/**
 * @function
 * @desc 保存并发起审批
 */
const saveAudit = async (payload) => {
  const newId = await saveDraft(payload);
  loading.value = true;
  apis.submitEntrust({ id: newId }).then(res => {
    if (res) {
      message.success('保存并发起审批成功');
      cancel();
    }
  }).finally(() => {
      loading.value = false;
  });
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (action?: string) => {
  const formData = await onGetFormData();
  if (action === 'audit') {
    saveAudit(formData);
  } else if (action === 'draft') {
    saveDraft(formData).then((res) => {
      message.success('保存成功');
      emit('complete', res);
    });
  }
}

defineExpose({
  'onSave': handleSave,
})

/**
 * @function
 * @desc 加载详情
 */
const onInitFormData = async (res: any) => {
  const { contractRefValue, underTestCustomerRefValue, formDataValue, businessUserRefValue } = await formatResponseData(res);
  contractRef.value = contractRefValue;
  underTestCustomerRef.value = underTestCustomerRefValue;
  businessUserRef.value = businessUserRefValue;
  formData.value = formDataValue;
}

watch(() => props.entrustRecord, (entrustRecord) => {
    if (entrustRecord) {
      onInitFormData(entrustRecord);
    }
}, { immediate: true })

onMounted(() => {
  
})
</script>
<script lang="ts">
export default { name: 'EntrustInfoForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>