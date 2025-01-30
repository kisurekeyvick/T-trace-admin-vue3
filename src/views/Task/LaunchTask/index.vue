<template>
  <ContentWrap>
    <div class="PrefabricateFormPage">
      <div class="form-left">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          label-width="110px"
        >
          <el-form-item label="采样项目名称:" prop="projectName">
            <el-input 
              v-model="formData.projectName" 
              clearable 
              placeholder="请输入采样项目名称" 
              :style="{ width: '300px' }" 
            />
          </el-form-item>
          
          <el-form-item label="任务配置:" >
            <div class="task-list">
              <div class="add-task">
                <el-button type="primary" @click="handleAddTask()">
                  <Icon class="mr-5px" icon="ep:plus" />
                  添加任务
                </el-button>
              </div>

              <template v-for="taskItem in formData.taskList" :key="taskItem.key">
                <div class="task-list_item">
                  <el-descriptions
                    title=""
                    direction="vertical"
                    :column="3"
                    border
                  >
                    <el-descriptions-item label="客户选择" :span="1">
                      <template v-if="taskItem.customer">
                        <el-tag 
                          class="elTagTaskItem"
                          type="success"
                          closable
                          @close="handleCloseCustomer(taskItem)"
                        >{{ taskItem?.customer?.name }}</el-tag>
                      </template>

                      <span @click="handleShowChooseCustomer(taskItem)">
                        <el-button type="info" :icon="Plus" circle />
                      </span>

                      <!-- <el-select  
                        v-model="taskItem.customer" 
                        clearable 
                        placeholder="请选择"
                        filterable
                        remote
                        reserve-keyword
                        :remote-method="(query) => { remoteSearchCustomer(query, taskItem) }"
                        :loading="taskItem.customerLoading"
                        @change="handleCustomerChange($event, taskItem)"
                      >
                        <el-option
                          v-for="dict in taskItem.customerOptions"
                          :key="dict.value"
                          :label="dict.name"
                          :value="dict.id"
                        />
                      </el-select> -->
                    </el-descriptions-item>
                    <el-descriptions-item label="采样点位" :span="2">
                      <el-select  
                        v-model="taskItem.pointLocation" 
                        multiple
                        clearable placeholder="请选择">
                        <el-option
                          v-for="dict in taskItem.pointLocationOptions"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.uuid"
                        />
                      </el-select>
                    </el-descriptions-item>
                    <el-descriptions-item label="任务选择" :span="1">
                      <template v-if="taskItem.task">
                        <el-tag 
                          class="elTagTaskItem"
                          type="success"
                          closable
                          @close="handleCloseTask(taskItem)"
                        >{{ taskItem?.task?.name }}</el-tag>
                      </template>

                      <span @click="handleShowChooseTask(taskItem)">
                        <el-button type="info" :icon="Plus" circle />
                      </span>
                    </el-descriptions-item>
                    <el-descriptions-item label="任务开始时间" :span="1">
                      <el-date-picker
                        v-model="taskItem.time"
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
                    <el-descriptions-item label="检测人员" :span="3">
                      <div class="detectionPerson-list">
                        <template 
                          v-for="(person, index) in taskItem.detectionPerson" 
                          :key="person.code + '_' + index">
                          <span class="detectionPerson-list_item">
                            {{ person.name }}

                            <span class="detectionPerson-delete" @click="handleDeleteDetectionPerson(index, taskItem)">
                              <el-icon><Delete /></el-icon>
                            </span>
                          </span>
                        </template>

                        <span @click="handleShowChooseStaff(taskItem)">
                          <el-button type="info" :icon="Plus" circle />
                        </span>
                      </div>
                    </el-descriptions-item>
                    <el-descriptions-item label="样品编号" :span="1">
                      <el-input 
                        v-model="taskItem.sampleCode"
                        clearable
                        placeholder="请输入"
                      />
                    </el-descriptions-item>
                    <el-descriptions-item label="样品类型" :span="2">
                      <el-select 
                        v-model="taskItem.sampleTypeList" 
                        clearable 
                        multiple
                        placeholder="请选择"
                      >
                        <el-option
                          v-for="dict in sampleTypeOptions"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
                    </el-descriptions-item>
                  </el-descriptions>

                  <span class="task-item_delete" 
                    @click="handleDeleteTask(index)">
                    <Icon class="mr-5px" icon="ep:delete" />
                  </span>
                </div>
              </template>
            </div>
          </el-form-item>

          <el-form-item label="备注:" prop="remark">
            <el-input 
              :rows="5"
              type="textarea"
              v-model="formData.remark"
              placeholder="请输入备注"
              clearable
              :style="{ width: '1000px' }" 
            />
          </el-form-item>

          <template v-if="chooseStaffProps.show">
            <ChooseStaffDialog 
              :title="chooseStaffProps.title"
              :choosedPersonList="chooseStaffProps.choosedPersonList"
              :min="minDetectionPersonCount"
              @close="handleCloseChooseStaff"
              @complete="handleCompleteChooseStaff"
            />
          </template>

          <template v-if="chooseTaskProps.show">
            <ChooseTaskDialog 
              :title="chooseTaskProps.title"
              :choosedTask="chooseTaskProps.choosedTask"
              @close="handleCloseChooseTask"
              @complete="handleCompleteChooseTask"
            />
          </template>

          <template v-if="chooseCustomerProps.show">
            <ChooseCustomerDialog 
              :title="chooseCustomerProps.title"
              :chooseCustomer="chooseCustomerProps.chooseCustomer"
              @close="handleCloseChooseCustomer"
              @complete="handleCompleteChooseCustomer"
            />
          </template>

          <el-form-item>
            <div class="footer">
              <el-button @click="cancel()">取消</el-button>
              <el-button :loading="loading" type="primary" @click="submit()">发起</el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import * as customerApis from '@/api/custom/customList/index';
import * as taskApi from '@/api/task/taskList/index';
import * as apis from '@/api/task/launchTask/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as StaffApis from '@/api/organization/staff/index';
import { Plus, Delete } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import ChooseStaffDialog from '@/views/Task/LaunchTask/components/ChooseStaffDialog/index.vue';
import ChooseTaskDialog from '@/views/Task/LaunchTask/components/ChooseTaskDialog/index.vue';
import ChooseCustomerDialog from '@/views/Task/LaunchTask/components/ChooseCustomerDialog/index.vue';
import { builTaskItem, initFormData } from './config';
import type { IOptions } from './config';
import { cloneDeep } from 'lodash-es';

const message = useMessage();
const router = useRouter();

const typeOptions = ref<IOptions>([]);
/** 样品类型 */
const sampleTypeOptions = ref<IOptions>([]);

/** 表单数据 */
const formRef = ref<FormInstance>();
const formData = reactive<{
  projectName: string
  remark: string
  taskList: Array<ReturnType<typeof builTaskItem>>
}>({
  ...initFormData()
});
const minDetectionPersonCount: number = 2;
const formRule = reactive<FormRules<any>>({
  projectName: [{  required: true, message: '请输入采样项目名称', trigger: 'blur' }],
});
const loading = ref(false);

/** 选择采样员弹窗 */
const chooseStaffProps = ref<{
  show: boolean
  title: string
  choosedPersonList: any[],
  recordKey: string 
}>({
  show: false,
  title: '',
  choosedPersonList: [],
  recordKey: ''
});

/** 选择任务弹窗 */
const chooseTaskProps = ref<{
  show: boolean
  title: string
  choosedTask: any,
  recordKey: string 
}>({
  show: false,
  title: '',
  choosedTask: null,
  recordKey: ''
});

/** 选择客户弹窗 */
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
  recordKey: string 
}>({
  show: false,
  title: '',
  choosedCustomer: null,
  recordKey: ''
})

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  // router.replace('/task/prefabricateTaskList');
}

/**
 * @function
 * @desc 搜索客户
 */
const remoteSearchCustomer = (query: string, taskItem) => {
  if (query) {
    taskItem.customerLoading = true;
    /**
     * TODO: 搜索检测因子
     */
    const payload = {
      name: query,
      pageNo: 1,
      pageSize: 50,
    };
    customerApis.getCustomerList(payload).then(res => {
      const { list } = res;
      taskItem.customerOptions = list;
    }).finally(() => {
      taskItem.customerLoading = false;
    });
  } else {
    taskItem.customerOptions = [];
  }
}

/**
 * @function
 * @desc 清空选择的任务
 */
const handleCloseTask = (taskItem) => {
  taskItem.task = null;
}

/**
 * @function
 * @desc 打开任务选择
 */
const handleShowChooseTask = (taskItem) => {
  chooseTaskProps.value = {
    show: true,
    title: '任务选择',
    choosedTask: cloneDeep(taskItem.task),
    recordKey: taskItem.key
  };
}

/**
 * @function
 * @desc 取消任务选择
 */
const handleCloseChooseTask = () => {
  chooseTaskProps.value.show = false;
}

/**
 * @function
 * @desc 完成任务选择
 */
const handleCompleteChooseTask = (taskInfo) => {
  handleCloseChooseTask();

  const { recordKey } = chooseTaskProps.value;
  const targetTask = formData.taskList.find(item => item.key === recordKey);
  if (targetTask) {
    targetTask.task = cloneDeep(taskInfo);
  }
}

/**
 * @function
 * @desc 清空选择的客户
 */
const handleCloseCustomer = (taskItem) => {
  taskItem.customer = null;
  taskItem.pointLocationOptions = [];
  taskItem.pointLocation = [];
}

/**
 * @function
 * @desc 开始选择客户
 */
const handleShowChooseCustomer = (taskItem) => {
  chooseCustomerProps.value = {
    show: true,
    title: '客户选择',
    choosedCustomer: cloneDeep(taskItem.customer),
    recordKey: taskItem.key
  };
}

/**
 * @function
 * @desc 关闭选择客户
 */
const handleCloseChooseCustomer = () => {
  chooseCustomerProps.value.show = false;
}

/**
 * @function
 * @desc 完成客户选择
 */
const handleCompleteChooseCustomer = (choosedCustomerValue) => {
  handleCloseChooseCustomer();

  const { recordKey } = chooseCustomerProps.value;
  const target = formData.taskList.find(item => item.key === recordKey);
  if (!target) {
    return;
  }

  target.customer = cloneDeep(choosedCustomerValue);
  target.pointLocation = [];

  if (choosedCustomerValue.pointLocation) {
    const pointLocation = JSON.parse(choosedCustomerValue.pointLocation);
    target.pointLocationOptions = pointLocation;
  } else {
    target.pointLocationOptions = []
  }
}

/**
 * @function
 * @desc 客户选择
 */
const handleCustomerChange = (value: string, taskItem) => {
  taskItem.pointLocation = [];
  const target = taskItem.customerOptions.find(item => item.id === value);
  if (!target) {
    taskItem.pointLocationOptions = [];
    return;
  }

  if (target.pointLocation) {
    const pointLocation = JSON.parse(target.pointLocation);
    taskItem.pointLocationOptions = pointLocation;
  } else {
    taskItem.pointLocationOptions = [];
  }
}

/**
 * @function
 * @desc 打开人员选择
 */
const handleShowChooseStaff = (taskItem) => {
  chooseStaffProps.value = {
    show: true,
    title: '检测人员选择',
    choosedPersonList: cloneDeep(taskItem.detectionPerson),
    recordKey: taskItem.key
  };
}

/**
 * @function
 * @desc 删除人员
 */
const handleDeleteDetectionPerson = (index: number, taskItem) => {
  taskItem.detectionPerson.splice(index, 1);
}

/**
 * @function
 * @desc 取消人员选择
 */
const handleCloseChooseStaff = () => {
  chooseStaffProps.value.show = false;
}

/**
 * @function
 * @desc 完成人员选择
 */
const handleCompleteChooseStaff = (list) => {
  handleCloseChooseStaff();

  const { recordKey } = chooseStaffProps.value;
  const targetTask = formData.taskList.find(item => item.key === recordKey);
  if (targetTask) {
    targetTask.detectionPerson = cloneDeep(list);
  }
}

const handleAddTask = () => {
  formData.taskList.unshift(builTaskItem());
}

const handleDeleteTask = (index) => {
  formData.taskList.splice(index, 1);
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

    const personIsEnough = formData.taskList.every(item => item.detectionPerson.length >= minDetectionPersonCount);
    if(!personIsEnough) {
      message.warning(`请保证至少每个子任务存在${minDetectionPersonCount}位检测人员`);
      return;
    }

    ElMessageBox.confirm(
      '您成功发起采样项目！',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '',
        type: 'success',
        showCancelButton: false
      }
    ).then(() => {
      Object.assign(formData, {
        ...initFormData()
      });
    });
  })
}

/**
 * @function
 * @desc 获取样品类型
 */
const loadSampleTypeList = () => {
  const payload = {
    dictType: 'sample_type',
    pageNo: 1,
    pageSize: 50
  };

  DictDataApi.getDictDataPage(payload).then(res => {
    sampleTypeOptions.value = res.list;
  });
}

onMounted(() => {
  loadSampleTypeList();
})
</script>
<style lang="scss" scoped>
  @import './index.scss';
</style>