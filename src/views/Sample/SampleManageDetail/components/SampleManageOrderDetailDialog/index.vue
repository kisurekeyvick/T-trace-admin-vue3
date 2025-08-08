<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="950"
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
        <el-table
          :data="detectionSampleList"
          :width="850"
          border
        >
          <el-table-column align="left" width="200" show-overflow-tooltip label="检测因子" prop="detectionName" />
          <el-table-column align="left" label="对应采样单" prop="sampleTemplate" />
          <el-table-column 
            fixed="right"
            label="操作" 
            align="center" 
            prop="type"
            width="150"
          >
            <template #default="scope">
              <el-button link type="success" size="small" @click="handleSampleAction('split', scope.row)">
                拆分
              </el-button>
              <el-button link type="success" size="small" @click="handleSampleAction('adjust', scope.row)">
                调整
              </el-button>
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
        @close="handleUserAction('close')"
        @complete="handleCompleteChooseUserDialog"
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
import { Plus, EditPen } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { getInitFormData } from './config';
import type { IOptions, IFormData } from './config';
import { pick } from 'min-dash';

const userStore = useUserStore();
const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  samplePlanDetail: any
  flatSampleTypeOptions: any[]
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  samplingDate: [{  required: true, message: '请选择采样日期', trigger: 'blur' }],
})
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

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

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 检测因子-采样单 list */
const detectionSampleList = ref<any[]>([]);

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

    const { detectionSampleCode, sampleTypeId } = props.record;
    const { samplingDate, remark } = formData;
    const { id: samplingPlanId, entrustContract } = props.samplePlanDetail;
    const { projectCode, projectName, entrustOrganization, entrustOrganizationCustomerId,
      testedOrganizationCustomerId, testedOrganization
    } = entrustContract;
    const target = props.flatSampleTypeOptions.find(samp => samp.value === sampleTypeId);
    const payload = {
      code: detectionSampleCode,
      ...pick(props.record, [
        'entrustContractId',
        'detectionId', 'detectionName', 'attribute', 'frequency', 'cycle',
        'sampleTypeId'
      ]),
      sampleTypeName: target?.label || '',
      samplingPlanId,

      ...props.action === 'add' && {
        samplingStatus: 0,
      },
      ...props.action === 'add' && {
        auditStatus: 0
      },

      projectCode,
      projectName,
      /** 委托单位 */
      entrustOrganizationCustomerId,
      entrustOrganization,
      /** 受测单位 */
      customerId: testedOrganizationCustomerId,
      customerName: testedOrganization,

      samplingDate: dayjs(samplingDate).format('YYYY-MM-DD HH:mm:ss'),
      samplingUserId: sampleUserRef.value.id,
      samplingUserName: sampleUserRef.value.nickname,
      auditorUserId: auditUserRef.value.id,
      auditorUserName: auditUserRef.value.nickname,
      remark
    };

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
}

onMounted(() => {
  handleInitFormData();
})
</script>
<script lang="ts">
export default { name: 'SampleManageOrderDetailDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>