<template>
  <ContentWrap>
    <div class="PrefabricateFormPage">
      <div class="form-left">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          label-width="120px"
        >
          <el-form-item label="项目名称:" prop="name">
            <el-input 
              v-model="formData.name" 
              clearable 
              placeholder="请输入项目名称" 
              :style="{ width: '600px' }" 
            />
          </el-form-item>
          <el-form-item label="委托单位:" prop="customerId">
            <template v-if="formData?.customerInfo?.customer">
              <el-tag 
                class="elTagTaskItem"
                type="success"
                closable
                @close="handleCloseCustomer()"
              >{{ formData?.customerInfo?.customer?.name }}</el-tag>
            </template>

            <span @click="handleChooseCustomer()">
              <el-button type="info" :icon="Plus" circle />
            </span>
          </el-form-item>
          <el-form-item label="采样人员:" prop="detectionPerson">
            <template 
              v-for="(person, index) in formData.detectionPerson" 
              :key="person.code + '_' + index">

              <el-tag 
                class="elTagTaskItem"
                type="success"
                closable
                @close="handleDeleteDetectionPerson(index)"
              >{{ person.name }}</el-tag>
            </template>

            <span @click="handleShowChooseStaff">
              <el-button type="info" :icon="Plus" circle />
            </span>
          </el-form-item>
          <el-form-item label="采样点位:" prop="pointLocation">
            <el-select  
              v-model="formData.pointLocation" 
              multiple
              clearable placeholder="请选择"
              :style="{ width: '600px' }" 
            >
              <el-option
                v-for="dict in formData?.customerInfo?.pointLocationOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.uuid"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="" prop="">
            <div :style="{ width: '600px' }" >
              <el-alert
                title=""
                type="info"
                show-icon
                :closable="false"
              >
                <p>第一步：选择 "客户"，获取采样点位信息。</p>
                <p>第二步：选择 "采样点位"后会展示 "采样点位配置" 按钮。</p>
                <p>第三步：点击 "采样点位配置"按钮进行采样配置。</p>
              </el-alert>
            </div>
          </el-form-item>
          <template v-if="Array.isArray(formData.pointLocation) && formData.pointLocation.length > 0">
            <el-form-item label="" prop="">
              <el-button @click="renderSamplePoints" type="primary">采样点位配置</el-button>
            </el-form-item>
          </template>

          <template v-for="taskItem in formData.tasks" :key="taskItem.key">
            <el-form-item :label="''" prop="">
              <div class="task-list_item">
                <el-descriptions
                  direction="vertical"
                  :column="6"
                  border
                >
                  <template #title>
                    <div class="taskHeadTitle">
                      <span class="taskHeadTitle_label">{{ taskItem.title }}</span>
                    </div>
                  </template>
                  <template #extra>
                    <el-button 
                        v-if="taskItem.task" 
                        type="primary"  
                        size="small"
                        plain
                        @click="buildTaskSampleList(taskItem)">
                        生成样品清单
                      </el-button>
                  </template>

                  <el-descriptions-item label="任务选择" :span="2">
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
                  <el-descriptions-item label="任务委托开始时间" :span="1">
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
                  <el-descriptions-item label="采样人员" :span="2">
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
                            />
                          </el-descriptions-item>
                          <el-descriptions-item label="样品种类" :span="2">
                            <el-select 
                              v-model="sampleItem.sampleTypes" 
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
                      </div>
                    </template>
                  </div>
                </template>
              </div>
            </el-form-item>
          </template>

          <el-form-item label="采样备注:" prop="remark">
            <el-input 
              :rows="5"
              type="textarea"
              v-model="formData.remark"
              placeholder="请输入采样备注"
              clearable
              :style="{ width: '600px' }" 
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
              :choosedCustomer="chooseCustomerProps.choosedCustomer"
              @close="handleCloseChooseCustomer"
              @complete="handleCompleteChooseCustomer"
            />
          </template>

          <el-form-item>
            <div class="footer">
              <el-button @click="cancel()">取消</el-button>
              <el-button :loading="loading" type="primary" @click="submit()">
                {{ taskIdRef ? '修改' : '发起' }}
              </el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import * as CustomerApis from '@/api/custom/customList/index';
import * as taskApi from '@/api/task/taskList/index';
import * as PrefabricateTaskApis from '@/api/task/prefabricateTask/index';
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
import { initFormData, initCustomerInfo, buildTasks,
  buildSampleListByFrequency
} from './config';
import type { IOptions, IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { Console } from 'console';

const message = useMessage();
const router = useRouter();

const typeOptions = ref<IOptions>([]);
/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);

/** 采样任务ID【只有编辑情况才会存在】 */
const taskIdRef = ref<string>('');

/** 表单数据 */
const formDetail = ref<any>(null);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>({
  ...initFormData()
});
const minDetectionPersonCount: number = 2;
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入采样项目名称', trigger: 'blur' }],
  pointLocation: [{  required: true, message: '请选择采样点位', trigger: 'blur' }],
});
const loading = ref(false);

/** 缓存的列表数据 */
const listStore = ref<{
  prefabricateTaskList: any[]
  staffList: any[]
  customerList: any[]
}>({
  prefabricateTaskList: [],
  staffList: [],
  customerList: []
});

/** 选择采样员弹窗 */
const chooseStaffProps = ref<{
  show: boolean
  title: string
  taskItem?: IFormData['tasks']['0'] | null
  choosedPersonList: any[],
}>({
  show: false,
  title: '',
  taskItem: null,
  choosedPersonList: [],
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
}>({
  show: false,
  title: '',
  choosedCustomer: null,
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
  const targetTask = formData.tasks.find(item => item.key === recordKey);
  if (targetTask) {
    targetTask.task = cloneDeep(taskInfo);
  }
}

/**
 * @function
 * @desc 清空选择的客户
 */
const handleCloseCustomer = () => {
  formData.customerId = '';
  formData.customerInfo = initCustomerInfo();
}

const handleChooseCustomer = () => {
  chooseCustomerProps.value = {
    show: true,
    title: '客户选择',
    choosedCustomer: cloneDeep(formData.customerInfo.customer)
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

  const { pointLocation, id } = choosedCustomerValue;
  let pointLocationOptions = [];
  if (pointLocation) {
    const pointLocationList = JSON.parse(pointLocation);
    pointLocationOptions = pointLocationList;
  } else {
    pointLocationOptions = []
  }

  formData.customerId = id;
  formData.customerInfo = {
    customer: cloneDeep(choosedCustomerValue),
    pointLocationOptions
  };
}

/**
 * @function
 * @desc 生成采样点位配置
 */
const renderSamplePoints = async () => {
  const newTasks = buildTasks({
    pointLocation: formData.pointLocation,
    customerInfo: formData.customerInfo
  });

  const oldTaskKeyList = formData.tasks.map(i => i.key);
  const finalNewTasksKeyList = newTasks.filter(taskItem => !oldTaskKeyList.includes(taskItem.key));
  formData.tasks.unshift(...finalNewTasksKeyList);

  console.log('newTasks', newTasks)
}

/**
 * @function
 * @desc 生成样品清单
 */
const buildTaskSampleList = (taskItem: IFormData['tasks']['0']) => {
  taskItem.sampleList = buildSampleListByFrequency(taskItem.frequency);
}


/**
 * @function
 * @desc 打开人员选择
 */
const handleShowChooseStaff = (taskItem?: IFormData['tasks']['0']) => {
  if (taskItem) {
    chooseStaffProps.value = {
      show: true,
      title: '检测人员选择',
      choosedPersonList: cloneDeep(formData.detectionPerson),
      taskItem: cloneDeep(taskItem)
    };
  } else {
    chooseStaffProps.value = {
      show: true,
      title: '检测人员选择',
      choosedPersonList: cloneDeep(formData.detectionPerson),
      taskItem: null
    };
  }
}

/**
 * @function
 * @desc 删除人员
 */
const handleDeleteDetectionPerson = (index: number) => {
  formData.detectionPerson.splice(index, 1);
}

/**
 * @function
 * @desc 删除采样人员
 */
const handleDeleteDetectionPersonInTable = (taskItem: IFormData['tasks']['0'], index) => {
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

  const taskItem = chooseStaffProps.value.taskItem;
  if (taskItem) {
    const target = formData.tasks.find(item => item.key === taskItem.key);
    if (target) {
      target.detectionPerson = cloneDeep(list);
    }
  } else {
    formData.detectionPerson = cloneDeep(list);
  }
}

const handleDeleteTask = (index) => {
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

    const personIsEnough = formData.tasks.every(item => item.detectionPerson.length >= minDetectionPersonCount);
    if(!personIsEnough) {
      message.warning(`请保证至少每个子任务存在${minDetectionPersonCount}位检测人员`);
      return;
    }
    
    console.log('formData数据', formData)
    const { tasks: theTasks } = formData;
    const tasks = theTasks.map(item => {
      return {
        ...pick(item, ['id', 'taskProjectId']),
        customerId: item?.customer?.id,
        pointLocation: (item?.pointLocation || []).join(','),
        taskTemplateId: item?.task?.id,
        employeesIds: (item?.detectionPerson || []).map(i => i.id).join(','),
        sampleCode: item?.sampleCode,
        sampleTypes: (item?.sampleTypes || []).join(','),
        startTime: item?.startTime ? new Date(item?.startTime).getTime() : '',
        frequency: item?.frequency,
      };
    });
    let updatePayload = {};
    if (formDetail.value) {
      Object.assign(updatePayload, {
        ...pick(formDetail.value, ['id', 'code'])
      });
    };
    const payload = {
      ...updatePayload,
      ...pick(formData, ['name', 'remark']),
      tasks
    };

    const useApi = formDetail.value ? apis.updateTaskProject(payload) : apis.createTaskProject(payload);

    useApi.then(res => {
      ElMessageBox.confirm(
        '您成功发起采样项目！是否前往 "项目监控" 查看任务进度？',
        '提示',
        {
          confirmButtonText: '前往项目监控',
          cancelButtonText: '继续发起采样项目',
          type: 'success',
          showCancelButton: false
        }
      ).then(() => {
        router.push('/task/taskList');
      }).catch(() => {
        Object.assign(formData, {
          ...initFormData()
        });
      });
    });
  })
}

/**
 * @function
 * @desc 获取样品种类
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

/**
 * @function
 * @desc 加载任务详情
 */
const loadTaskDetail = () => {
  if (!taskIdRef.value) {
    return;
  }

  apis.getTaskProjectInfo({
    id: taskIdRef.value
  }).then(res => {
    formDetail.value = cloneDeep(res);
    const { name, remark, tasks } = res;
    Object.assign(formData, {
      name, remark,
      tasks: tasks.map(item => {
        const { 
          sampleTypes, pointLocation, 
          /** 采样员 */
          employeesIds, 
          /** 客户 */
          customerId,
          /** 任务 */
          taskTemplateId
        } = item;

        const detectionPerson = (employeesIds || '').split(',') as string[];
        const customer = listStore.value.customerList.find(i => String(i.id) === String(customerId))
        const staffList = listStore.value.staffList.filter(i => detectionPerson.includes(String(i.id)))
        const taskTemplate = listStore.value.prefabricateTaskList.find(i => String(i.id) === String(taskTemplateId))

        return {
          ...omit(item, ['employeesIds']),
          key: item.id,
          customer: cloneDeep(customer),
          detectionPerson: cloneDeep(staffList), 
          pointLocation: (pointLocation || '').split(','),
          pointLocationOptions: customer?.pointLocation ? JSON.parse(customer?.pointLocation) : [],
          sampleTypes: (sampleTypes || '').split(','),
          task: cloneDeep(taskTemplate)
        };
      })
    });
  });
}

/**
 * @function
 * @desc 加载基础数据
 */
const loadBasicData = () => {
  if (!taskIdRef.value) {
    return Promise.resolve('');
  }

  return new Promise((resolve, reject) => {
    Promise.all([
      /** 预制任务列表 */
      PrefabricateTaskApis.getTaskTemplateList({ pageNo: 1, pageSize: -1 }),
      /** 员工列表 */
      StaffApis.getStaffList({ pageNo: 1, pageSize: -1 }),
      /** 客户列表 */
      CustomerApis.getCustomerList({ pageNo: 1, pageSize: -1 }),
    ]).then(res => {
      const [prefabricateTaskRes, staffRes, customerRes] = res;
      listStore.value = {
        prefabricateTaskList: prefabricateTaskRes.list,
        staffList: staffRes.list,
        customerList: customerRes.list
      };

      console.log('listStore.value', listStore.value)
      resolve('');
    });
  });
}

onMounted(() => {
  const { query } = router.currentRoute.value;
  const { taskId } = query;
  taskIdRef.value = taskId as string;

  loadBasicData().then(() => {
    loadSampleTypeList();
    loadTaskDetail();
  });
});
</script>
<style lang="scss" scoped>
  @import './index.scss';
</style>