<template>
  <div class="EpibolyEvaluationForm">
    <p class="EpibolyEvaluationForm-title" v-if="title">
      {{ title }}
    </p>

    <div class="basic-form">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRule"
        :label-width="100"
        :disabled="readable"
      >
        <div class="tableListBox">
            <div class="table-body">
              <div class="tableHead">
                <template v-for="(head, index) in tableData.tableHead" :key="index">
                  <span
                    :class="[
                      index === 1 ? 'secondTh' : '',
                      index === 2 ? 'thirdTh' : '',
                    ]">{{ head }}</span>
                </template>
              </div>
              <div class="tableBody">
                <template 
                  v-for="(tableFormItem, trIndex) in tableData.formList" 
                  :key="tableFormItem.key"
                >
                  <div class="tableBody-item">
                    <!-- 样品编号 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.sampleCode"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 送检人 -->
                    <span class="formItemInputTxtBox">
                      <template v-if="tableFormItem.sendInspectUser">
                        <el-tag 
                          class="elTagTaskItem"
                          type="success"
                          closable
                          @close="handleInspectUserAction('clear')"
                        >{{ tableFormItem?.sendInspectUser?.name }}</el-tag>
                      </template>

                      <el-button 
                        class="elTagTaskItem-editBtn"
                        type="primary" 
                        plain
                        size="small"
                        :icon="EditPen"  
                        circle
                        @click="handleInspectUserAction('choose')"
                      />
                    </span>
                    <!-- 送检日期 dateTime -->
                    <span class="formItemInputTxtBox">
                      <el-date-picker
                        v-model="tableFormItem.dateTime"
                        type="date"
                        placeholder="请选择"
                      />
                    </span>
                    <!-- 分包项目 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.projectName"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 分包报告编号 -->
                    <span class="formItemInputTxtBox">
                      <el-input
                        class="formItemInputTxt"
                        v-model="tableFormItem.epibolyReportCode"
                        size="small"
                        :readonly="readable"
                      />
                    </span>
                    <!-- 报告日期 -->
                    <span class="formItemInputTxtBox">
                      <el-date-picker
                        v-model="tableFormItem.reportTime"
                        type="date"
                        placeholder="请选择"
                      />
                    </span>

                    <div 
                      class="tableBody-operation"
                      v-if="!readable"
                    >
                      <template v-if="tableData.formList.length > 1">
                        <el-tooltip
                          effect="dark"
                          content="删除当前一行"
                          placement="top-start"
                        >
                          <el-button
                            type="danger" size="small" :icon="Delete" circle 
                            @click="handleDeleteRow({
                              type: 'tr',
                              index: trIndex
                            })"
                          />
                        </el-tooltip>
                      </template>
                      <el-tooltip
                        effect="dark"
                        content="向下添加一行"
                        placement="top-start"
                      >
                        <el-button
                          type="success" size="small" :icon="Plus" circle 
                          @click="handleAddRow({
                            type: 'tr',
                            index: trIndex
                          })"
                        />
                      </el-tooltip>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </div>
      </el-form>

      <template v-if="chooseInspectUserProps.show">
        <ChooseUserDialog 
          :title="chooseInspectUserProps.title"
          :choosedPerson="chooseInspectUserProps.choosedPerson"
          :multiple="true"
          :range="{ min: 1, max: 1 }"
          @close="handleInspectUserAction('close')"
          @complete="handleCompleteChooseInspectUser"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick, debounce } from 'lodash-es';
import { Plus, Delete, EditPen, Warning } from '@element-plus/icons-vue';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { buildTrData, buildInitFormListData, getInitFormData } from './config';
import type { IFormData } from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const message = useMessage();

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({});

/** 选择分包商弹窗 */
const chooseUserProps = ref<{
  show: boolean
  title: string
  chooseSupplier: any,
  record: any
}>({
  show: false,
  title: '',
  chooseSupplier: null,
  record: null,
});

/** table数据 */
const tableData = ref<{
  tableHead: string[]
  formList: any[]
}>({
  tableHead: ['样品编号', '送检人', '送检日期', '分包项目', '分包报告编号', '报告日期'],
  formList: buildInitFormListData()
});

/** 选择采样员弹窗 */
const chooseInspectUserProps = ref<{
  show: boolean
  title: string
  record: any
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  record: null,
  choosedPerson: [],
}); 

/**
 * @function
 * @desc 针对选择客户的操作
 */
const handleInspectUserAction = (action: 'clear' | 'choose' | 'close', record?: any) => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    record.sendInspectUser = null;
  } else if (action === 'choose') {
    /** 清空选择的客户 */
    chooseInspectUserProps.value = {
      show: true,
      title: '送检人选择',
      record: cloneDeep(record),
      choosedPerson: cloneDeep(record.sendInspectUser)
    };
  } else if (action === 'close') {
    /** 关闭选择送检人 */
    chooseUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成客户选择
 */
const handleCompleteChooseInspectUser = (choosedUserValue) => {
  handleInspectUserAction('close');

  if (chooseInspectUserProps.value.record) {
    const { index } = choosedUserValue.value.record;
    tableData.value.formList[index].sendInspectUser = {
      ...pick(choosedUserValue, ['name', 'id'])
    };
  }
}

/**
 * @function
 * @desc 添加一行
 */
const handleAddRow = (payload: {
  type: 'td' | 'tr',
  index: number
}) => {
  const { index, type } = payload;
  const list = tableData.value.formList;
  if (type === 'tr') {
    list.splice(index + 1, 0, buildTrData());
  }
}

/**
 * @function
 * @desc 删除一行
 */
 const handleDeleteRow = (payload: {
  type: 'td' | 'tr',
  index: number
}) => {
  const { index, type } = payload;
  const list = tableData.value.formList;
  if (type === 'tr' && list.length <= 1) {
    message.warning('不可删除');
    return;
  }

  list.splice(index, 1);
}


</script>
<script lang="ts">
export default { name: 'EpibolyEvaluationForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>