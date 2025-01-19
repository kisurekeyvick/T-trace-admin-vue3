<template>
  <ContentWrap>
    <div class="PrefabricateFormPage">
      <div class="form-left">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          label-width="100px"
        >
          <el-form-item label="客户信息:" prop="customer">
            <el-select 
              :style="{ width: '300px' }"  
              v-model="formData.customer" clearable placeholder="请选择">
              <el-option
                v-for="dict in typeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="" >
            <div>
              <span>客户信息采样点位</span>
            </div>
          </el-form-item>
          
          <el-form-item label="任务:" >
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
                    :size="size"
                    border
                  >
                    <el-descriptions-item label="开始时间" :span="1">
                      <el-date-picker
                        v-model="taskItem.time"
                        type="datetime"
                        placeholder="请选择时间"
                      />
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
                    <el-descriptions-item label="任务频次" :span="1">
                      <el-input-number
                        v-model="taskItem.frequency"
                        :min="1"
                        controls-position="right"
                      />
                    </el-descriptions-item>
                    <el-descriptions-item label="检测人员" :span="3">
                      <el-select 
                        v-model="taskItem.personList" 
                        clearable 
                        multiple
                        placeholder="请选择"
                        :style="{ width: '450px' }"  
                      >
                        <el-option
                          v-for="dict in taskItem.personOptions"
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
import type { FormInstance, FormRules } from 'element-plus';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getTaskList, builTaskItem } from './config';
import type { IOptions } from './config';

const message = useMessage();
const router = useRouter();

const typeOptions = ref<IOptions>([]);
const taskOptions = ref<IOptions>(getTaskList());

/** 表单数据 */
const formRef = ref<FormInstance>();
const formData = reactive<any>({
  customer: '',
  customerPayloadInfo: {},
  taskList: [{}]
});
const formRule = reactive<FormRules<any>>({
  customer: [{  required: true, message: '请选择', trigger: 'blur' }],
});
const loading = ref(false);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  // router.replace('/task/prefabricateTaskList');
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
</script>
<style lang="scss" scoped>
  .task-list {
    margin-bottom: 24px;
    

    .add-task {
      margin-bottom: 24px;
    }

    &_item {
      margin-bottom: 24px;
      position: relative;

      .task-item_delete {
        position: absolute;
        right: -36px;
        top: 0;
        cursor: pointer;
      }
    }
  }
</style>