<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1100"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      label-position="top"
      label-width="95px"
      v-loading="formProps.loading"
    >
      <div class="formBox" v-if="action === 'add'">
        <el-row :gutter="12">
          <el-col :sm="8">
            <el-form-item label="周期:" prop="cycle">
              <el-input-number
                v-model="formData.cycle"
                :min="1"
                :max="10"
                controls-position="right"
                class="!w-240px"
              />
            </el-form-item>
          </el-col>

          <el-col :sm="8">
            <el-form-item label="任务频次:" prop="frequency">
              <el-input-number
                v-model="formData.frequency"
                :min="1"
                :max="10"
                controls-position="right"
                class="!w-240px"
              />
            </el-form-item>
          </el-col>

          <el-col :sm="8">
            <el-form-item label="属性:" prop="attribute">
              <el-select  
                v-model="formData.attribute" 
                clearable 
                :multiple="false"
                placeholder="请选择"
              >
                <el-option label="无" value="无" />
                <el-option label="出口" value="出口" />
                <el-option label="进口" value="进口" />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :sm="8">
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
                :render-after-expand="false"
                style="width: 240px"
              />
            </el-form-item>
          </el-col>

          <el-col :sm="8">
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
            <el-form-item 
              label="方法因子:" 
              prop="preFactorOptions"
              :rules="[{required: true, message: '请选择方法因子', trigger: 'blur'}]"  
            >
              <el-checkbox-group 
                v-model="formData.preFactorOptions"
              >
                <template v-for="(option, index) in detectionFactorOptions" :key="index">
                  <el-checkbox :label="option.label" :value="option.value" />
                </template>
              </el-checkbox-group>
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

      <div class="formSampleList" v-if="formData.tasks.length > 0">
        <el-table 
          :data="formData.tasks"
          border
          max-height="650"
        >
          <el-table-column align="left" min-width="80" label="周期" prop="cycle">
            <template #default="scope">
              <span>第{{ scope.row.cycle }}周期</span>
            </template>
          </el-table-column>
          <el-table-column align="left" min-width="80" label="频次" prop="frequency">
            <template #default="scope">
              <span>第{{ scope.row.frequency }}频次</span>
            </template>
          </el-table-column>
          <el-table-column align="left" width="120" label="属性" prop="attribute">
            <template #default="scope">
              <el-select  
                v-model="scope.row.attribute" 
                placeholder="请选择"
              >
                <el-option label="无" value="无" />
                <el-option label="出口" value="出口" />
                <el-option label="进口" value="进口" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column align="left" width="200" label="样品种类" prop="sampleTypeId">
            <template #default="scope">
              <el-tree-select
                v-model="scope.row.sampleTypeId"
                :data="sampleTypeOptions"
                check-strictly
                filterable
                :render-after-expand="false"
                style="width: 160px"
                :disabled="true"
              />
            </template>
          </el-table-column>
          <el-table-column align="left" width="400" label="方法因子" prop="detectionFactorIds">
            <template #default="scope">
              <el-select  
                v-model="scope.row.detectionFactorIds" 
                multiple
                collapse-tags
                :max-collapse-tags="4"
                clearable placeholder="请选择"
                class="!w-370px"
              >
                <el-option
                  v-for="dict in preFactorOptionsRef"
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
              width="70"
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
        <template v-if="formData.tasks.length > 0">
          <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
        </template>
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

console.log('detectionFactorOptions', props.detectionFactorOptions)

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});
const preFactorOptionsRef = ref<IOptions>([]);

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
    const { cycle, frequency, sampleTypeId, attribute, preFactorOptions } = formData;
    preFactorOptionsRef.value = props.detectionFactorOptions.filter(i => preFactorOptions.includes(i.value));

    formData.tasks = initSampleListItem({
      cycle, frequency, sampleTypeId, 
      detectionFactorIds: preFactorOptionsRef.value.map(i => i.value),
      sampleTypeOptions: props.sampleTypeOptions, attribute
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
            'cycle', 'frequency', 'sampleTypeId', 'detectionSampleCode', 'attribute'
        ]),
        detectionFactorIds: detectionFactorIds.join(',')
      });
    } else if (props.action === 'add') {
      const promiseList = tasks.map(task => {
        const { detectionFactorIds } = task;
        const payload = {
          ...otherPaylaod,
          ...pick(task, [
            'cycle', 'frequency', 'sampleTypeId', 'attribute'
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

  preFactorOptionsRef.value = cloneDeep(props.detectionFactorOptions);

  const { 
    cycle, detectionFactorIds, detectionId, 
    detectionSampleCode, frequency,
    sampleTypeId, attribute
  } = props.record;
  Object.assign(formData, {
    detectionId,
    tasks: [{
      cycle, frequency, detectionSampleCode,
      sampleTypeId, attribute,
      detectionFactorIds: detectionFactorIds.split(',').map(i => Number(i))
    }]
  });

  console.log('formData', formData)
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