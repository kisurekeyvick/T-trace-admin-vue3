<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="650"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      label-width="90px"
      v-loading="formProps.loading"
    >
      <el-form-item label="采样日期:" prop="sampleDate">
        <el-date-picker
          v-model="formData.sampleDate"
          type="datetime"
          class="!w-350px"
          placeholder="请选择时间"
          format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="采样人员:" required>
        <template v-if="sampleUserRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleUserAction('clear', 'sampleUser')"
          >{{ sampleUserRef?.nickname }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleUserAction('choose', 'sampleUser')"
        />
      </el-form-item>

      <el-form-item label="审核人员:" required>
        <template v-if="auditUserRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleUserAction('clear', 'auditUser')"
          >{{ auditUserRef?.nickname }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleUserAction('choose', 'auditUser')"
        />
      </el-form-item>
    </el-form>

    <template v-if="chooseUserProps.show">
      <ChooseUserDialog 
        :title="chooseUserProps.title"
        :choosedPerson="chooseUserProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        @close="handleUserAction('close')"
        @complete="handleCompleteChooseUserDialog"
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
import { Plus, EditPen } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { getInitFormData } from './config';
import type { IOptions, IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
}>();

const dialogVisible = ref<boolean>(true);
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 采样人员信息 */
const sampleUserRef = ref<any>(null);
/** 审核人员信息 */
const auditUserRef = ref<any>(null);
/** 采样人员弹窗 */
const chooseUserProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
  userType: 'auditUser' | 'sampleUser'
}>({
  show: false,
  title: '',
  choosedPerson: [],
  userType: 'auditUser'
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}

/**
 * @function
 * @desc 针对保管人员选择
 */
 const handleUserAction = (action: 'clear' | 'choose' | 'close', userType?: 'auditUser' | 'sampleUser') => {
  if (action === 'clear') {
    /** 清空选择的人员 */
    if (userType === 'auditUser') {
      auditUserRef.value = null;
    } else if (userType === 'sampleUser') {
      sampleUserRef.value = null;
    }
  } else if (action === 'choose') {
    /** 人员选择 */
    const title = userType === 'auditUser' ? '审核人员选择' : '采样人员选择';
    const getChoosedPerson = () => {
      if (userType === 'auditUser') {
        return auditUserRef.value ? [auditUserRef.value] : [];
      } else {
        return sampleUserRef.value ? [sampleUserRef.value] : [];
      }
    };
    const choosedPerson = getChoosedPerson();
    chooseUserProps.value = {
      show: true,
      title,
      choosedPerson,
      userType: userType!
    };
  } else if (action === 'close') {
    /** 关闭人员选择 */
    chooseUserProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择保管人员
 */
const handleCompleteChooseUserDialog = (list) => {
  handleUserAction('close');
  const target = list[0];
  const result = {
    ...target,
    useDepartment: target.deptId,
    useDepartmentName: target.deptName,
    custodianUserIds: target.id
  };
  if (chooseUserProps.value.userType === 'auditUser') {
    auditUserRef.value = result;
  } else {
    sampleUserRef.value = result;
  }
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {

}
</script>
<script lang="ts">
export default { name: 'SampleManageOrderDetailDialog' };
</script>
<style lang="scss" scoped>
  @import url('./index.scss');
</style>