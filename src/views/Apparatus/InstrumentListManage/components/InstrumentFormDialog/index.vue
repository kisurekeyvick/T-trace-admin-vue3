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
      <el-form-item label="仪器名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="100"
          show-word-limit
          clearable
        />
      </el-form-item>
      <el-form-item label="仪器类型:" prop="middleCategory">
        <el-select v-model="formData.middleCategory" clearable placeholder="请选择">
          <el-option
            v-for="dict in instrumentTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="型号规格:" prop="deviceModel">
        <el-input 
          v-model="formData.deviceModel"
          placeholder="请输入型号规格"
        />
      </el-form-item>
      <el-form-item label="型号规格:" prop="deviceModel">
        <el-input 
          v-model="formData.deviceModel"
          placeholder="请输入型号规格"
        />
      </el-form-item>

      <el-form-item label="出厂编号:" prop="factoryCode">
        <el-input 
          v-model="formData.factoryCode"
          placeholder="请输入出厂编号"
        />
      </el-form-item>

      <el-form-item label="生产厂家:" prop="factory">
        <el-input 
          v-model="formData.factory"
          placeholder="请输入生产厂家"
        />
      </el-form-item>

      <el-form-item label="购置时间:" prop="purchTime">
        <el-date-picker
          v-model="formData.purchTime"
          type="datetime"
          placeholder="请选择购置时间"
          class="!w-240px" 
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      
      <el-form-item label="购置费用(元):" prop="charge">
        <el-input-number 
          v-model="formData.charge" 
          placeholder="请输入购置费用"
          controls-position="right" 
          :min="0"
          :precision="2"
          class="!w-240px" 
        />
      </el-form-item>
      
      <el-form-item label="开始使用时间:" prop="useTime">
        <el-date-picker
          v-model="formData.useTime"
          type="datetime"
          placeholder="请选择开始使用时间"
          class="!w-240px" 
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      
      <el-form-item label="保管人员" prop="keeper">
        <template v-if="keeperRef">
            <el-tag 
              class="elTagTaskItem"
              type="success"
              closable
              @close="handleCloseKeeper()"
            >{{ keeperRef?.nickname }}</el-tag>
          </template>

          <span @click="handleChooseKeeper()">
            <template v-if="keeperRef">
              <el-button type="info" :icon="EditPen" circle />
            </template>
            <template v-else>
              <el-button type="info" :icon="Plus" circle />
            </template>
          </span>

        <!-- <el-select 
          v-model="formData.keeper" 
          clearable placeholder="请选择保管人员">
          <el-option
            v-for="dict in keeperOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select> -->
      </el-form-item>

      <el-form-item label="使用科室" prop="department" v-if="keeperRef?.deptName">
        <el-tag 
            class="elTagTaskItem"
            type="success"
        >{{ keeperRef?.deptName }}</el-tag>
        
        <!-- <el-tree-select 
          v-model="formData.department"
          :data="deptOptions"
          clearable 
          :check-strictly=true
          :props="{
            children: 'children',
            label: 'name',
            value: 'id',
          }"
          class="!w-240px" 
          filterable
          placeholder="请选择"
          @change="handleDeptChange"
        /> -->
      </el-form-item>
      
      <el-form-item label="检定周期(月):" prop="vectifyCycle">
        <el-input-number 
          v-model="formData.vectifyCycle" 
          placeholder="请输入检定周期"
          controls-position="right" 
          class="!w-240px" 
          :min="0"
        />
      </el-form-item>
      
      <el-form-item label="房间号:" prop="roomNum">
        <el-input 
          v-model="formData.roomNum"
          placeholder="请输入房间号"
        />
      </el-form-item>
      
      <el-form-item label="检定属性:" prop="checkType">
        <el-select v-model="formData.checkType" clearable placeholder="请选择">
          <el-option
            v-for="dict in checkTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <!-- <el-form-item label="关联校准仪类型:" prop="calibrationInstrumentIds">
        <el-select v-model="formData.calibrationInstrumentIds" clearable placeholder="请选择关联校准仪类型">
          <el-option
            v-for="dict in calibratorTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="强制出库前校准:" prop="forceOutboundCalibration">
        <el-switch 
          size="large"
          v-model="formData.forceOutboundCalibration" 
          inline-prompt
          active-text="需要校准"
          inactive-text="不需要校准"  
        />
      </el-form-item>
      <el-form-item label="强制入库前校准:" prop="forceInboundCalibration">
        <el-switch 
          size="large"
          v-model="formData.forceInboundCalibration" 
          inline-prompt
          active-text="需要校准"
          inactive-text="不需要校准"  
        />
      </el-form-item>

      <el-form-item label="默认有效期:" prop="validTime">
        <el-input
          v-model="formData.validTime"
          type="number"
          placeholder="请输入有效期"
          style="width: 200px"
        >
          <template #append>
            <el-select v-model="formData.validTimeUnit" placeholder="单位" style="width: 80px">
              <el-option label="天" value="day" />
              <el-option label="小时" value="hour" />
            </el-select>
          </template>
        </el-input>
      </el-form-item> -->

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
      
      <el-form-item label="送检前自我校准:" prop="beforeRemark">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.beforeRemark"
          placeholder="请输入"
          clearable
        />
      </el-form-item>
    </el-form>

    <template v-if="chooseKeeperProps.show">
        <ChooseStaffDialog 
          :title="chooseKeeperProps.title"
          :choosedPersonList="chooseKeeperProps.choosedPersonList"
          :min="1"
          :max="1"
          @close="handleCloseChooseKeeper"
          @complete="handleCompleteChooseKeeper"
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
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/apparatus/sampler/index';
import ChooseStaffDialog from '@/views/Task/LaunchTask/components/ChooseStaffDialog/index.vue';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';
import { Plus, EditPen } from '@element-plus/icons-vue';

const message = useMessage();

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

/** 选择采样员弹窗 */
const chooseKeeperProps = ref<{
  show: boolean
  title: string
  choosedPersonList: any[],
}>({
  show: false,
  title: '',
  choosedPersonList: [],
});

/** 保管人员信息 */
const keeperRef = ref<any>(null);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入仪器名称', trigger: 'blur' }],
  status: [{  required: true, message: '请选择仪器状态', trigger: 'blur' }],
  checkType: [{  required: true, message: '请选择检定属性', trigger: 'blur' }],
  // department: [{  required: true, message: '请选择部门', trigger: 'blur' }],
  // keeper: [{  required: true, message: '请选择保管人员', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record: any) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'middleCategory', 'modelNumber',
          'projectNature', 'status', 'remark', 'calibrationInstrumentIds'
        ]),
        forceOutboundCalibration: record.forceOutboundCalibration === 1,
        forceInboundCalibration: record.forceInboundCalibration === 1,
      };
    }
}, { immediate: true })

/**
 * @function
 * @desc 删除保管人员
 */
const handleCloseKeeper = () => {
  keeperRef.value = null;
}

/**
 * @function
 * @desc 打开人员选择
 */
const handleChooseKeeper = () => {
  chooseKeeperProps.value = {
    show: true,
    title: '保管人员选择',
    choosedPersonList: keeperRef.value ? [keeperRef.value] : [],
  };
}

/**
 * @function
 * @desc 取消选择保管人员
 */
const handleCloseChooseKeeper = () => {
  chooseKeeperProps.value.show = false;
}

/**
 * @function
 * @desc 完成选择保管人员
 */
 const handleCompleteChooseKeeper = (list) => {
  handleCloseChooseKeeper();
  keeperRef.value = list[0];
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
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const { forceOutboundCalibration, forceInboundCalibration } = formData.value;
    const finalForceOutboundCalibration = forceOutboundCalibration ? 1 : 0;
    const finalForceInboundCalibration = forceInboundCalibration ? 1 : 0;
    const payload = {
      forceOutboundCalibration: finalForceOutboundCalibration,
      forceInboundCalibration: finalForceInboundCalibration
    };

    const useApiFunc = props.action === 'edit' ? apis.updateSampler({
      id: props.record?.id,
      ...formData.value,
      largeCategory: 1,
      ...payload
    }) : apis.createSampler({
      ...formData.value,
      largeCategory: 1,
      ...payload
    });

    useApiFunc.then(res => {
      if (res) {
          ElMessage({
              message: '保存成功',
              type: 'success',
          });

          emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'InstrumentFormDialog' };
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>