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
      label-width="110px"
      v-loading="formProps.loading"
    >
      <div class="formBox" v-if="action === 'add'">
        <el-row :gutter="24">
          <el-col :sm="12">
            <el-form-item label="周期:" prop="cycle">
              <el-input-number
                v-model="formData.cycle"
                :min="1"
                controls-position="right"
                class="!w-240px"
              />
            </el-form-item>
          </el-col>

          <el-col :sm="12">
            <el-form-item label="任务频次:" prop="frequency">
              <el-input-number
                v-model="formData.frequency"
                :min="1"
                controls-position="right"
                class="!w-240px"
              />
            </el-form-item>
          </el-col>
          
          <el-col :sm="12">
            <el-form-item 
              label="样品种类:"
              prop="sampleTypeId"
              :rules="[{required: true, message: '请选择样品种类', trigger: 'blur'}]"
            >
              <el-tree-select
                v-model="formData.sampleTypeId"
                :data="sampleTypeOptions"
                check-strictly
                filterable
                clearable
                :render-after-expand="false"
                style="width: 240px"
              />
            </el-form-item>
          </el-col>

          <el-col :sm="12">
            <el-form-item 
              label="测点名称:" 
              prop="detectionId"
              :rules="[{required: true, message: '请选择测点', trigger: 'blur'}]"  
            >
              <el-select  
                v-model="formData.detectionId" 
                allow-create
                clearable 
                filterable
                :multiple="false"
                placeholder="请选择"
                class="!w-240px"
              >
                <el-option
                  v-for="dict in pointLocationOptions"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :sm="24">
            <div class="formBox-operation">
              <el-button 
                type="primary" 
                :icon="Plus" 
                plain 
                @click="handleBuild">生成样品清单</el-button>
            </div>
          </el-col>
        </el-row>
      </div>

      <div class="formSampleList">
        <el-table 
          :data="formData.tasks"
          border
          max-height="650"
        >
          <el-table-column align="left" label="周期" prop="cycle">
            <template #default="scope">
              <span>第{{ scope.row.cycle }}周期</span>
            </template>
          </el-table-column>
          <el-table-column align="left" label="频次" prop="frequency">
            <template #default="scope">
              <span>第{{ scope.row.frequency }}频次</span>
            </template>
          </el-table-column>
          <el-table-column align="left" width="270" label="样品种类" prop="sampleTypeId">
            <template #default="scope">
              <el-tree-select
                v-model="scope.row.sampleTypeId"
                :data="sampleTypeOptions"
                check-strictly
                filterable
                :render-after-expand="false"
                style="width: 240px"
                :disabled="true"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" width="270" label="方法因子" prop="detectionFactorIds">
            <template #default="scope">
              <el-select  
                v-model="scope.row.detectionFactorIds" 
                multiple
                clearable placeholder="请选择"
                class="!w-240px"
              >
                <el-option
                  v-for="dict in detectionFactorOptions"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </template>
          </el-table-column>
          <template v-if="action === 'add'">
            <el-table-column 
              fixed="right" 
              label="操作" 
              align="center" 
              prop="type"
              width="100"
            >
              <template #default="scope">
                <el-button 
                  link 
                  type="danger" 
                  size="small" 
                  @click="handleDelete(scope.$index)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </template>
        </el-table>

        <!-- <template v-for="(taskItem, index) in formData.tasks" :key="index">
          <el-card shadow="hover" class="formSampleListItem">
            <template #header>
              <p>
                <span>第{{ taskItem.cycle }}周期</span>
                <el-divider direction="vertical" />
                <span>第{{ taskItem.frequency }}频次</span>

                <span v-if="action === 'add'" class="deleteBox" @click="handleDelete(index)">
                  <el-button
                    type="danger" size="small" :icon="Delete" circle
                  />
                </span>
              </p>
            </template>
            
            <el-row :gutter="24">
              <el-col :sm="12">
                <el-form-item 
                  label="样品种类:"
                  :prop="`tasks.${index}.sampleTypeId`"
                  :rules="[{required: true, message: '请选择样品种类', trigger: 'blur' }]"
                >
                  <el-tree-select
                    v-model="taskItem.sampleTypeId"
                    :data="sampleTypeOptions"
                    check-strictly
                    filterable
                    :render-after-expand="false"
                    style="width: 350px"
                    :disabled="true"
                  />
                </el-form-item>
              </el-col>

              <el-col :sm="12">
                <el-form-item 
                  label="检测因子:"
                  :prop="`tasks.${index}.detectionFactorIds`" 
                  :rules="[{required: true, message: '请选择检测因子', trigger: 'blur'}]"  
                >
                  <el-select  
                    v-model="taskItem.detectionFactorIds" 
                    multiple
                    clearable placeholder="请选择"
                    :style="{ width: '350px' }" 
                  >
                    <el-option
                      v-for="dict in detectionFactorOptions"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>
        </template> -->
      </div>
    </el-form> 

    <!-- <template v-if="chooseCustomerProps.show">
      <ChooseCustomerDialog 
        :title="chooseCustomerProps.title"
        :choosedCustomer="chooseCustomerProps.choosedCustomer"
        @close="handleCustomerAction('close')"
        @complete="handleCompleteChooseCustomer"
      />
    </template> -->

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
import { Plus, EditPen, Delete } from '@element-plus/icons-vue';
import { cloneDeep, pick } from 'lodash-es';
import type { FormInstance } from 'element-plus';
// import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import type { IOptions, IFormData } from './config';
import { getInitFormData, initSampleListItem } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  entrust: any
  action: 'add' | 'edit'
  title: string
  sampleTypeOptions: IOptions
  pointLocationOptions: any
  detectionFactorOptions: IOptions
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 选择采样人员弹窗 */
// const choosedCustomerRef = ref<any>(null);
// const chooseCustomerProps = ref<{
//   show: boolean
//   title: string
//   choosedCustomer: any,
// }>({
//   show: false,
//   title: '',
//   choosedCustomer: null,
// });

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
// const handleCustomerAction = (action: 'clear' | 'choose' | 'close') => {
//   if (action === 'clear') {
//     /** 清空选择的客户 */
//     choosedCustomerRef.value = null;
//   } else if (action === 'choose') {
//     /** 选择客户 */
//     chooseCustomerProps.value = {
//       show: true,
//       title: '被测单位选择',
//       choosedCustomer: cloneDeep(choosedCustomerRef.value)
//     };
//   } else if (action === 'close') {
//     /** 关闭选择客户 */
//     chooseCustomerProps.value.show = false;
//   }
// }

/**
 * @function
 * @desc 完成采样人员选择
 */
// const handleCompleteChooseCustomer = (choosedCustomerValue) => {
//   handleCustomerAction('close');
//   choosedCustomerRef.value = {
//     ...choosedCustomerValue
//   };
// }

/**
 * @function
 * @desc 生成样品清单
 */
const handleBuild = () => {
  formRef.value?.validateField().then(() => {
    const { cycle, frequency, sampleTypeId } = formData;
    formData.tasks = initSampleListItem({
      cycle, frequency, sampleTypeId,
      sampleTypeOptions: props.sampleTypeOptions
    });
  });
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
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    const { tasks, detectionId } = formData;
    if (Array.isArray(tasks) && tasks.length === 0) {
      message.warning('未配置样品，请继续完善');
      return;
    }

    formProps.value.loading = true;

    const detectionTarget = props.pointLocationOptions.find(i => i.value === detectionId);
    const otherPaylaod = {
      id: props?.record?.id,
      entrustContractId: props.entrust.id,
      ...pick(formData, ['detectionId']),
      detectionName: detectionTarget?.label || detectionId,
      detectionId: detectionTarget?.value || detectionId
    };
    
    let useApiFunc: Promise<any> = Promise.resolve('');
    if (props.action === 'edit') {
      const task = formData.tasks[0];
      const { detectionFactorIds } = task;
      useApiFunc = apis.updateEntrustSampleDetail({
        ...otherPaylaod,
        ...pick(task, [
            'cycle', 'frequency', 'sampleTypeId', 'detectionSampleCode'
        ]),
        detectionFactorIds: detectionFactorIds.join(',')
      });
    } else if (props.action === 'add') {
      const promiseList = tasks.map(task => {
        const { detectionFactorIds } = task;
        const payload = {
          ...otherPaylaod,
          ...pick(task, [
            'cycle', 'frequency', 'sampleTypeId'
          ]),
          detectionFactorIds: detectionFactorIds.join(',')
        };
        return apis.createEntrustSampleDetail(payload);
      });
      useApiFunc = Promise.all(promiseList);
    }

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
 * @desc 编辑下，初始化表单
 */
const initFormData = () => {
  if (props.action !== 'edit') {
    return;
  }

  const { 
    cycle, detectionFactorIds, detectionId, 
    detectionSampleCode, frequency,
    sampleTypeId
  } = props.record;
  Object.assign(formData, {
    detectionId,
    tasks: [{
      cycle, frequency, detectionSampleCode,
      sampleTypeId,
      detectionFactorIds: detectionFactorIds.split(',').map(i => Number(i))
    }]
  });
}

onMounted(() => {
  initFormData();
})
</script>
<script lang="ts">
export default { name: 'MeasurePointFormDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>