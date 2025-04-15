<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="950"
    @close="cancel()"
  >
    <div>
      <el-button 
        type="primary" 
        :icon="Plus" 
        plain 
        size="small"
        @click="handleAdd">新增</el-button>
    </div>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      label-width="160px"
      v-loading="formProps.loading"
    >
      <el-form-item label="" >
        <template v-for="(taskItem, index) in formData.tasks" :key="taskItem.key">
          <el-form-item :label="''" prop="">
            <div class="task-list_item">
              <el-descriptions
                direction="vertical"
                :column="2"
                border
              >
                <template #title>
                  <div class="taskHeadTitle">
                    <span class="taskHeadTitle_label">
                      <el-icon><Flag /></el-icon>
                      {{ index + 1 }}.
                      {{ taskItem.title }}
                    </span>
                  </div>
                </template>
                <template #extra>
                  <el-button 
                      v-if="taskItem.task" 
                      type="primary"  
                      size="small"
                      plain
                      @click="buildSampleList(taskItem)">
                      生成样品清单
                    </el-button>
                </template>
                <el-descriptions-item label="任务开始时间" :span="1">
                  <el-date-picker
                    v-model="taskItem.startTime"
                    type="datetime"
                    placeholder="请选择时间"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="任务频次" :span="1">
                  <el-input-number
                    v-model="taskItem.frequency"
                    :min="1"
                    controls-position="right"
                  />
                </el-descriptions-item>
                <!-- <el-descriptions-item label="采样人员" :span="1">
                  <template 
                      v-for="(person, index) in taskItem.detectionPerson" 
                      :key="person.code + '_' + index">

                      <el-tag 
                        class="elTagTaskItem"
                        type="success"
                        closable
                        @close="handleDeleteDetectionPersonInTable(taskItem, index)"
                      >{{ person.name }}</el-tag>
                    </template>

                    <span @click="handleShowChooseStaff(taskItem)">
                      <el-button type="info" :icon="Plus" circle />
                    </span>
                </el-descriptions-item> -->
                <el-descriptions-item label="采样点位" :span="1">
                  <el-select  
                    v-model="taskItem.pointLocation" 
                    multiple
                    clearable placeholder="请选择"
                    :style="{ width: '350px' }" 
                  >
                    <el-option
                      v-for="dict in pointLocationOptions"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.uuid"
                    />
                  </el-select>
                </el-descriptions-item>
              </el-descriptions>

              <template v-if="taskItem.sampleList.length > 0">
                <el-divider content-position="left" class="sampleDivider">样品清单列表</el-divider>
                
                <div class="sample-list">
                  <template v-for="sampleItem in taskItem.sampleList" :key="sampleItem.key">
                    <div class="sample-list_item">
                      <el-descriptions
                          title=''
                          direction="vertical"
                          :column="3"
                          border
                        >
                        <el-descriptions-item label="样品编号" :span="1">
                          <el-input 
                            v-model="sampleItem.sampleCode"
                            clearable
                            placeholder="请输入"
                            :style="{ width: '350px' }" 
                          />
                        </el-descriptions-item>
                        <el-descriptions-item label="样品种类" :span="2">
                          <el-tree-select
                            v-model="sampleItem.sampleTypes"
                            :data="sampleTypeOptions"
                            check-strictly
                            multiple
                            :render-after-expand="false"
                            style="width: 350px"
                          />
                        </el-descriptions-item>
                      </el-descriptions>
                    </div>
                  </template>
                </div>
              </template>

              <span class="task-item_delete" @click="handleDelete(index)">
                <el-icon><Delete /></el-icon>
              </span>
            </div>
          </el-form-item>
        </template>
      </el-form-item>
    </el-form>

    <template v-if="chooseCustomerProps.show">
      <ChooseCustomerDialog 
        :title="chooseCustomerProps.title"
        :choosedCustomer="chooseCustomerProps.choosedCustomer"
        @close="handleCustomerAction('close')"
        @complete="handleCompleteChooseCustomer"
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
import * as apis from '@/api/entrust/entrustSample/index';
import { Plus, EditPen } from '@element-plus/icons-vue';
import { cloneDeep, pick } from 'lodash-es';
import type { FormInstance, FormRules } from 'element-plus';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import type { IOptions, IFormData } from './config';
import { getInitFormData, buildSampleListByFrequency } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  sampleTypeOptions: IOptions
  pointLocationOptions: any
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  // qualityControlRequirements: [{  required: true, message: '请选择', trigger: 'blur' }], 
  // addEvaluateStandard: [{  required: true, message: '请选择', trigger: 'blur' }], 
  // contractReview: [{  required: true, message: '请选择', trigger: 'blur' }], 
  // entrustDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  // entrustAuditDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  // planSamplingDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  // planSamplingCompleteDate: [{  required: true, message: '请选择时间', trigger: 'blur' }], 
  // laboratoryPlanCompleteDate: [{  required: true, message: '请选择时间', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 选择采样人员弹窗 */
const choosedCustomerRef = ref<any>(null);
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
});

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 针对选择的被测用户做操作
 */
const handleCustomerAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    choosedCustomerRef.value = null;
  } else if (action === 'choose') {
    /** 选择客户 */
    chooseCustomerProps.value = {
      show: true,
      title: '被测单位选择',
      choosedCustomer: cloneDeep(choosedCustomerRef.value)
    };
  } else if (action === 'close') {
    /** 关闭选择客户 */
    chooseCustomerProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成采样人员选择
 */
const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleCustomerAction('close');
  choosedCustomerRef.value = {
    ...choosedCustomerValue
  };
}

/**
 * @function
 * @desc 生成样品清单
 */
const buildSampleList = (taskItem: IFormData['tasks']['0']) => {
  taskItem.sampleList = buildSampleListByFrequency(taskItem.frequency);
}

/**
 * @function
 * @desc 新增
 */
const handleAdd = () => {

}

/**
 * @function
 * @desc 删除
 */
const handleDelete = (index) => {
  formData.tasks.splice(index, 1);
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {

}

</script>
<script lang="ts">
export default { name: 'SampleDetailFormDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>