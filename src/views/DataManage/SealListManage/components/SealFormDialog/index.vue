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
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="90"
    >
      <el-form-item label="印章名称:" prop="sealName">
        <el-input 
          v-model="formData.sealName"
          placeholder="请输入印章名称"
          clearable
        />
      </el-form-item>
      <el-form-item label="印章类型" prop="sealType">
        <el-select
          v-model="formData.sealType"
          placeholder="请选择印章类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.Seal_Type)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="图片上传:" prop="sealImagePath">
        <UploadImg 
          v-model="formData.sealImagePath" 
          :limit="1"
        /> 
      </el-form-item>
      <el-form-item label="印章高度" prop="sealHeight">
        <el-input-number 
          v-model="formData.sealHeight" 
          placeholder="请输入印章高度" 
          :min="50"
          clearable
          class="!w-250px"
          controls-position="right"
        >
          <template #prefix>
            <span>像素</span>
          </template>
        </el-input-number >
      </el-form-item>
      <el-form-item label="印章宽度" prop="sealWidth">
        <el-input-number
          v-model="formData.sealWidth" 
          placeholder="请输入印章宽度" 
          :min="50"
          clearable
          class="!w-250px"
          controls-position="right"
        >
          <template #prefix>
            <span>像素</span>
          </template>
        </el-input-number >
      </el-form-item>
      <el-form-item label="保管人员" required>
        <template v-if="sealKeeperRef">
          <el-tag 
            class="elTagTaskItem"
            type="success"
            closable
            @close="handleSealKeeperAction('clear')"
          >{{ sealKeeperRef?.nickname }}</el-tag>
        </template>

        <el-button 
          class="elTagTaskItem-editBtn"
          type="primary" 
          plain
          size="small"
          :icon="EditPen"  
          circle
          @click="handleSealKeeperAction('choose')"
        />
      </el-form-item>
      <!-- <el-form-item label="归属部门:" prop="deptIds">
        <el-tree-select
          v-model="formData.deptIds"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          filterable
          multiple
          node-key="id"
          placeholder="请选择归属部门"
        />
      </el-form-item> -->
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="描述:" prop="description">
        <el-input 
          :rows="5"
          type="textarea"
          v-model="formData.description"
          placeholder="请输入描述"
          clearable
          maxlength="300"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template v-if="chooseSealKeeperProps.show">
      <ChooseUserDialog 
        :title="chooseSealKeeperProps.title"
        :choosedPerson="chooseSealKeeperProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        @close="handleSealKeeperAction('close')"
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
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import * as apis from '@/api/data/dataSeal/index';
import { defaultProps } from '@/utils/tree'
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  // deptList: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  sealName: [{  required: true, message: '请输入印章名称', trigger: 'blur' }],
  sealType: [{  required: true, message: '请选择印章类型', trigger: 'blur' }],
  sealImagePath: [{  required: true, message: '请上传印章图片', trigger: 'blur' }],
  sealHeight: [{ required: true, message: '印章高度（像素）不能为空', trigger: 'blur' }],
  sealWidth: [{ required: true, message: '印章宽度（像素）不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** 当前选择的业务员 */
const sealKeeperRef = ref<any>(null);
/** 选择采样员弹窗 */
const chooseSealKeeperProps = ref<{
  show: boolean
  title: string
  choosedPerson: any[],
}>({
  show: false,
  title: '',
  choosedPerson: [],
}); 

/**
 * @function
 * @desc 针对保管人员操作
 */
const handleSealKeeperAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 删除保管人员 */
    sealKeeperRef.value = null;
  } else if (action === 'choose') {
    /** 选择保管人员 */
    chooseSealKeeperProps.value = {
      show: true,
      title: '保管人员选择',
      choosedPerson: sealKeeperRef.value ? [cloneDeep(sealKeeperRef.value)] : [],
    };
  } else if (action === 'close') {
    /** 取消选择保管人员 */
    chooseSealKeeperProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成保管人员选择
 */
const handleCompleteChooseUserDialog = (list) => {
  handleSealKeeperAction('close');
  sealKeeperRef.value = list[0];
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
 * @desc 加载详情
 */
const loadDetail = () => {
  if (props.action === 'add') {
    return;
  }

  const { id } = props.record;
  apis.getSealManage(id).then((res: any) => {
    if (res) {
      const { sealKeeperId, sealKeeperName } = res;
      formData.value = {
        ...omit(res, ['sealKeeperName', 'sealKeeperId']),
      };
      if (sealKeeperName && sealKeeperId) {
        sealKeeperRef.value = {
          id: sealKeeperId,
          name: sealKeeperName,
          nickname: sealKeeperName
        };
      }
    }
  });
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
  if (!sealKeeperRef.value) {
    message.warning('请选择保管人员');
    return;
  }
  
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    formProps.value.loading = true;
    const { status } = formData.value;
    const { nickname: sealKeeperName, id: sealKeeperId } = sealKeeperRef.value;
    const otherData = {
      sealKeeperId,
      sealKeeperName,
    };

    const useApiFunc = props.action === 'edit' ? apis.updateSealManage({
      id: props.record?.id,
      ...formData.value,
      status: Number(status),
      ...otherData
    }) : apis.createSealManage({
      ...formData.value,
      status: Number(status),
      ...otherData
    });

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

onMounted(() => {
  loadDetail();
})
</script>
<script lang="ts">
export default { name: 'SealFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>