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
                      <el-select  
                        v-model="taskItem.customer" clearable placeholder="请选择">
                        <el-option
                          v-for="dict in taskItem.customerOptions"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
                    </el-descriptions-item>
                    <el-descriptions-item label="采样点位" :span="2">
                      <el-select  
                        v-model="taskItem.pointLocation" clearable placeholder="请选择">
                        <el-option
                          v-for="dict in taskItem.pointLocationOptions"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
                    </el-descriptions-item>
                    <el-descriptions-item label="任务选择" :span="1">
                      <el-select 
                        v-model="taskItem.task" 
                        clearable placeholder="请选择"
                        :style="{ width: '300px' }"  
                      >
                        <el-option
                          v-for="dict in taskOptions"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select>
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

                            <el-icon><Delete /></el-icon>
                          </span>
                        </template>

                        <span @click="handleShowChooseStaff(taskItem)">
                          <el-button type="info" :icon="Plus" circle />
                        </span>
                      </div>
                      

                      <!-- <el-select 
                        filterable
                        v-model="taskItem.detectionPerson" 
                        clearable 
                        multiple
                        placeholder="请选择"
                        remote
                        reserve-keyword
                        :remote-method="(query, taskItem) => {
                          remoteSearchDetectionPerson(query, taskItem)
                        }"
                        :loading="taskItem.detectionPersonLoading"
                      >
                        <el-option
                          v-for="dict in taskItem.detectionPersonOptions"
                          :key="dict.value"
                          :label="dict.label"
                          :value="dict.value"
                        />
                      </el-select> -->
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

          <template v-if="chooseStaffProps.show">
            <ChooseStaffDialog 
              :title="chooseStaffProps.title"
              :choosedPersonList="chooseStaffProps.choosedPersonList"
              @close="handleCloseChooseStaff"
              @complete="handleCompleteChooseStaff"
            />
          </template>

          <el-form-item>
            <div class="footer">
              <el-button @click="cancel()">取消</el-button>
              <el-button :loading="loading" type="primary" @click="submit()">提交</el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { Plus, Delete } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as StaffApis from '@/api/organization/staff/index';
import ChooseStaffDialog from '@/views/Task/LaunchTask/components/ChooseStaffDialog/index.vue';
import { getTaskList, builTaskItem } from './config';
import type { IOptions } from './config';
import { cloneDeep } from 'lodash-es';

const message = useMessage();
const router = useRouter();

const typeOptions = ref<IOptions>([]);
const taskOptions = ref<IOptions>(getTaskList());
/** 样品类型 */
const sampleTypeOptions = ref<IOptions>([]);

/** 表单数据 */
const formRef = ref<FormInstance>();
const formData = reactive<any>({
  customer: '',
  customerPayloadInfo: {},
  taskList: [{}]
});
const formRule = reactive<FormRules<any>>({
  projectName: [{  required: true, message: '请输入采样项目名称', trigger: 'blur' }],
});
const loading = ref(false);

/** 选择采样员弹窗 */
const chooseStaffProps = ref<{
  show: boolean
  title: string
  choosedPersonList: any[]
}>({
  show: false,
  title: '',
  choosedPersonList: []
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
 * @desc 打开人员选择
 */
const handleShowChooseStaff = (taskItem) => {
  chooseStaffProps.value = {
    show: true,
    title: '检测人员选择',
    choosedPersonList: cloneDeep(taskItem.detectionPerson)
  };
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
const handleCompleteChooseStaff = () => {
  handleCloseChooseStaff();
}

/**
 * @function
 * @desc 远端查询检测人员
 */
const remoteSearchDetectionPerson = (query: string, taskItem: any) => {
  console.log('query', query, 'taskItem', taskItem)
  const payload = {
    name: query,
    pageNo: 1,
    pageSize: 50
  };
  StaffApis.getStaffList(payload).then(res => {
    console.log('res 查询结果', res)
  })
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

    ElMessage({
      message: '保存成功',
      type: 'success',
    });

    setTimeout(() => {
      cancel();
    }, 1000 * 3);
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