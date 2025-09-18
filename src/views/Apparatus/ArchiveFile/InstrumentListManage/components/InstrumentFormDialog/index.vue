<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="120"
    >
      <el-form-item label="仪器:" required>
        <template v-if="instruClassifyRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleInstruClassifyAction('clear')"
          >{{ instruClassifyRef?.largeCategoryName }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleInstruClassifyAction('choose')"
        />
      </el-form-item>
      <template v-if="instruClassifyRef">
        <el-form-item label="仪器类型:">
          <span>{{ instruClassifyRef.middleCategoryName }}</span>
        </el-form-item>
      </template>

      <el-form-item label="型号规格:" prop="modelNumber">
        <el-input 
          v-model="formData.modelNumber"
          placeholder="请输入型号规格"
        />
      </el-form-item>

      <el-form-item label="出厂编号:" prop="factoryNumber">
        <el-input 
          v-model="formData.factoryNumber"
          placeholder="请输入出厂编号"
        />
      </el-form-item>

      <el-form-item label="生产厂家:" prop="manufacturer">
        <el-input 
          v-model="formData.manufacturer"
          placeholder="请输入生产厂家"
        />
      </el-form-item>

      <el-form-item label="精确度:" prop="accuracy">
        <el-input 
          v-model="formData.accuracy"
          placeholder="请输入精确度"
        />
      </el-form-item>

      <el-form-item label="购置时间:" prop="purchaseTime">
        <el-date-picker
          v-model="formData.purchaseTime"
          type="datetime"
          placeholder="请选择购置时间"
          class="!w-240px" 
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      
      <el-form-item label="购置费用(元):" prop="acquisitionCosts">
        <el-input-number 
          v-model="formData.acquisitionCosts" 
          placeholder="请输入购置费用"
          controls-position="right" 
          :min="0"
          :precision="2"
          class="!w-240px" 
        />
      </el-form-item>
      
      <el-form-item label="开始使用时间:" prop="startUseTime">
        <el-date-picker
          v-model="formData.startUseTime"
          type="datetime"
          placeholder="请选择开始使用时间"
          class="!w-240px" 
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      
      <el-form-item label="保管人员" required>
        <template v-if="keeperRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleKeeperAction('clear')"
          >{{ keeperRef?.nickname }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleKeeperAction('choose')"
        />
      </el-form-item>

      <el-form-item label="使用科室" v-if="keeperRef?.deptName">
        <el-tag 
            class="elTagTaskItem"
            type="success"
        >{{ keeperRef?.deptName }}</el-tag>
      </el-form-item>
      
      <el-form-item label="检定周期(月):" prop="verificationCycle">
        <el-input-number 
          v-model="formData.verificationCycle" 
          placeholder="请输入检定周期"
          controls-position="right" 
          class="!w-240px" 
          :min="0"
        />
      </el-form-item>
      
      <el-form-item label="房间号:" prop="roomNumber">
        <el-input 
          v-model="formData.roomNumber"
          placeholder="请输入房间号"
        />
      </el-form-item>
      
      <el-form-item label="检定属性:" prop="verificationAttribute">
        <el-select v-model="formData.verificationAttribute" clearable placeholder="请选择">
          <el-option
            v-for="dict in checkTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="是否在线设备:" prop="online">
        <el-switch 
          v-model="formData.online"
          active-text="是"
          inactive-text="否"
        />
      </el-form-item>

      <el-form-item label="仪器状态:" prop="status">
        <el-select v-model="formData.status" clearable placeholder="请选择仪器状态">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="备注:" prop="remark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.remark"
          placeholder="请输入备注"
          clearable
        />
      </el-form-item>
      
      <el-form-item label="送检前自我校准:" prop="selfCalibration">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.selfCalibration"
          placeholder="请输入"
          clearable
        />
      </el-form-item>
    </el-form>

    <template v-if="chooseKeeperProps.show">
      <ChooseUserDialog 
        :title="chooseKeeperProps.title"
        :choosedPerson="chooseKeeperProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
            deptId: userStore.getUser.deptId
        }"
        @close="handleKeeperAction('close')"
        @complete="handleCompleteChooseKeeperDialog"
      />
    </template>

    <template v-if="chooseInstruClassifyProps.show">
      <InstrumentClassifyChooseDialog 
        :title="chooseInstruClassifyProps.title"
        :choosedInstruClassifyList="chooseInstruClassifyProps.choosedInstruClassifyList"
        @close="handleInstruClassifyAction('close')"
        @complete="handleCompleteInstruClassifyDialog"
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
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import * as ClassifyApis from '@/api/apparatus/classify/index';
import { Plus, EditPen } from '@element-plus/icons-vue';
import { dayjs, FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/apparatus/instrument/index';
import { useUserStore } from '@/store/modules/user';
import InstrumentClassifyChooseDialog from '@/views/Apparatus/InstrumentClassifyListManage/componnets/InstrumentClassifyChooseDialog/index.vue';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';

const message = useMessage();
const userStore = useUserStore();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  instrumentTypeOptions: any[]
  statusOptions: any[]
  checkTypeOptions: any[]
  deptOptions: any[]
}>();

const dialogVisible = ref(true);

/** 保管人员信息 */
const keeperRef = ref<any>(null);
/** 选择保管人员弹窗 */
const chooseKeeperProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  choosedPerson: [],
});

/** 仪器类型信息 */
const instruClassifyRef = ref<any>(null);
/** 选择仪器类型弹窗 */
const chooseInstruClassifyProps = ref<{
  show: boolean
  title: string
  choosedInstruClassifyList: any,
}>({
  show: false,
  title: '',
  choosedInstruClassifyList: null,
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入仪器名称', trigger: 'blur' }],
  status: [{  required: true, message: '请选择仪器状态', trigger: 'blur' }],
  checkType: [{  required: true, message: '请选择检定属性', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/**
 * @function
 * @desc 针对保管人员选择
 */
const handleKeeperAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的人员 */
    keeperRef.value = null;
  } else if (action === 'choose') {
    /** 人员选择 */
    chooseKeeperProps.value = {
      show: true,
      title: '保管人员选择',
      choosedPerson: keeperRef.value ? [keeperRef.value] : [],
    };
  } else if (action === 'close') {
    /** 关闭人员选择 */
    chooseKeeperProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择保管人员
 */
 const handleCompleteChooseKeeperDialog = (list) => {
  handleKeeperAction('close');
  const target = list[0];
  keeperRef.value = {
    ...target,
    useDepartment: target.deptId,
    useDepartmentName: target.deptName,
    custodianUserIds: target.id
  };
}

/**
 * @function
 * @desc 针对仪器的操作
 */
const handleInstruClassifyAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的仪器类型 */
    instruClassifyRef.value = null;
  } else if (action === 'choose') {
    /** 选择仪器类型 */
    chooseInstruClassifyProps.value = {
      show: true,
      title: '仪器类型选择',
      choosedInstruClassifyList: instruClassifyRef.value || null,
    };
  } else if (action === 'close') {
    /** 关闭选择仪器类型 */
    chooseInstruClassifyProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成仪器类型选择
 */
const handleCompleteInstruClassifyDialog = (listItem) => {
  handleInstruClassifyAction('close');
  if (listItem) {
    const target = props.instrumentTypeOptions.find(i => i.value === listItem.classification);
    instruClassifyRef.value = {
      ...listItem,
      largeCategory: listItem.id,
      largeCategoryName: listItem.name,
      middleCategory: listItem.classification,
      middleCategoryName: target ? target.label : ''
    };
  }
}

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
  if (!instruClassifyRef.value) {
    message.warning('请选择仪器');
    return;
  }

  if (!keeperRef.value) {
    message.warning('请选择保管人员');
    return;
  }

  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const { online, purchaseTime, startUseTime } = formData.value;
    const { middleCategory, largeCategory, largeCategoryName } = instruClassifyRef.value;
    const { useDepartment, custodianUserIds } = keeperRef.value;
    const otherPayload = {};
    Object.assign(otherPayload, {
      online: online ? 1 : 0,
      middleCategory,
      largeCategory,
      name: largeCategoryName,
      useDepartment,
      custodianUserIds,
      smallCategory: '',
      purchaseTime: purchaseTime ? dayjs(purchaseTime).valueOf() : purchaseTime,
      startUseTime: startUseTime ? dayjs(startUseTime).valueOf() : startUseTime,
    });

    const useApiFunc = props.action === 'edit' ? apis.updateInstrument({
      id: props.record?.id,
      ...omit(formData.value, ['online', 'purchaseTime', 'startUseTime']),
      ...otherPayload,
    }) : apis.createInstrument({
      ...omit(formData.value, ['online', 'purchaseTime', 'startUseTime']),
      ...otherPayload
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
 * @desc 加载设备类型详情数据
 */
const loadInstrumentDetail = () => {
  return new Promise((resolve, reject) => {
    ClassifyApis.getClassifyDetail({ id: props.record.largeCategory }).then(res => {
      if (res) {
        resolve(res)
      } else {
        resolve({})
      }
    }).catch(() => {
      resolve({})
    });
  });
}

/**
 * @function
 * @desc 编辑状态下，更新表单数据
 */
const updateFormData = (classifyDetail: any) => {
  const record = props.record;
  if (record) {
      /** 更新选择的仪器 */
      const target = props.instrumentTypeOptions.find(i => i.value === classifyDetail.classification);
      instruClassifyRef.value = {
        ...classifyDetail && {
          ...classifyDetail
        },
        largeCategory: record['largeCategory'],
        middleCategory: record['middleCategory'],
        largeCategoryName: classifyDetail.name,
        middleCategoryName: target ? target.label : '',
      };

      /** 保管人员 */
      keeperRef.value = {
        id: Number(record['custodianUserIds']),
        name: record['custodianUserNames'],
        nickname: record['custodianUserNames'],
        deptId: record['useDepartment'],
        deptName: record['useDepartmentName'],
      };

      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'modelNumber', 'factoryNumber', 'manufacturer',
          'accuracy', 'purchaseTime', 'acquisitionCosts',
          'startUseTime', 'verificationCycle', 'roomNumber',
          'verificationAttribute', 'online', 'status', 'remark',
          'selfCalibration'
        ]),
      };
    }
}

onMounted(() => {
  if (props.action === 'edit') {
    loadInstrumentDetail().then((classifyDetail) => {
      updateFormData(classifyDetail);
    });
  }
})
</script>
<script lang="ts">
export default { name: 'InstrumentFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>