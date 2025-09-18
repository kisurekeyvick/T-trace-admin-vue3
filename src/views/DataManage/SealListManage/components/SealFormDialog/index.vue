<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="900"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
      :label-width="120"
    >
      <el-row :gutter="24">
        <el-col :span="12">
          <el-form-item label="印章名称:" prop="sealName">
            <el-input 
              v-model="formData.sealName"
              placeholder="请输入印章名称"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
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
        </el-col>
        <el-col :span="24">
          <el-form-item label="图片上传:" prop="sealImagePath">
            <UploadImg 
              v-model="formData.sealImagePath" 
              :limit="1"
            /> 
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="印章高度:" prop="sealHeight">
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
        </el-col>
        <el-col :span="12">
          <el-form-item label="印章宽度:" prop="sealWidth">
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
        </el-col>
        <el-col :span="12">
          <el-form-item label="保管人员:" required>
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
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态:" prop="status">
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
        </el-col>
        <el-col :span="24">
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
        </el-col>
      </el-row>

      <el-row :gutter="24">
        <div class="warningMessage">
          <el-alert
            class="mb-15px"
            :closable="false"
            type="warning"
            show-icon
          >
            <template #title>
              <div class="warningMessage-title">
                <span>请上传数字签名证书，如果暂无证书，可使用便利化工具生成自签名测试证书</span>
                <el-button type="primary" @click="handleP12Action('add')">去生成P12格式证书</el-button>
              </div>
            </template>
          </el-alert>
        </div>

        <el-col :span="12">
          <el-form-item label="证书别名:" prop="alias">
            <el-input 
              v-model="formData.alias" 
              clearable 
              placeholder="请输入证书别名" 
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="Keystore密码:" prop="keystorePass">
            <el-input 
              v-model="formData.keystorePass" 
              type="password" 
              placeholder="请输入密码"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="证书上传:" prop="p12FilePath">
              <BussinessUploadFile 
                v-model="formData.p12FilePath"
                :limit="1"
                :fileType="['p12']"
              />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template v-if="chooseSealKeeperProps.show">
      <ChooseUserDialog 
        :title="chooseSealKeeperProps.title"
        :choosedPerson="chooseSealKeeperProps.choosedPerson"
        :multiple="true"
        :range="{ min: 1, max: 1 }"
        :searchParams="{
          deptId: userStore.getUser.deptId
        }"
        @close="handleSealKeeperAction('close')"
        @complete="handleCompleteChooseUserDialog"
      />
    </template>

    <template v-if="p12CertificateProps.show">
      <P12Certificate 
        :title="p12CertificateProps.title"
        @close="handleP12Action('close')"
        @complete="handleP12Action('complete')"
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
import { Plus, Delete, Flag, EditPen, Check } from '@element-plus/icons-vue';
import * as apis from '@/api/data/dataSeal/index';
import { defaultProps } from '@/utils/tree'
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { useUpload } from '@/components/UploadFile/src/useUpload';
import P12Certificate from '@/components/P12Certificate/index.vue';
import { useUserStore } from '@/store/modules/user';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();
const userStore = useUserStore();
const { httpRequest } = useUpload('seal-config');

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
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }],
  ...props.action === 'add'  && {
    alias: [{ required: true, message: '请输入证书别名', trigger: 'blur' }],
    keystorePass: [{ required: true, message: '请输入Keystore密码', trigger: 'blur' }],
    p12FilePath: [{ required: true, message: '请上传证书', trigger: 'blur' }],
  }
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
        alias: '',
        keystorePass: '',
        p12FilePath: '',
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

/** P12证书弹窗 */
const p12CertificateProps = ref<{
  show: boolean
  title: string
}>({
  show: false,
  title: '',
}); 
const handleP12Action = (action: 'add' | 'complete' | 'close') => {
  if (action === 'add') {
    p12CertificateProps.value = {
      show: true,
      title: '生成P12证书'
    };
  } else if (
    action === 'close' ||
    action === 'complete'
  ) {
    p12CertificateProps.value.show = false;
  }
};

/**
 * todo
 * @function
 * @desc 上传之前，对证书进行校验
 */
const validBeforeSubmit = async () => {
  return Promise.resolve(true);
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
  
  formRef.value?.validate( async (valid) => {
    if (!valid) {
      return;
    }

    if (formData.value.p12FilePath) {
      /** 如果存在p12证书，则需要校验 */
      const isValid = await validBeforeSubmit();
      if (!isValid) {
        message.warning('证书校验不通过，请重新生成');
        return;
      }
    }

    formProps.value.loading = true;
    const { status } = formData.value;
    const { nickname: sealKeeperName, id: sealKeeperId } = sealKeeperRef.value;
    const otherData = {
      sealKeeperId,
      sealKeeperName,
    };

    let theFormData = {
      ...formData.value,
    };

    if (!formData.value.p12FilePath) {
      /** 编辑状态下，没有做覆盖p12操作 */
      Object.assign(theFormData, {
        alias: '', keystorePass: '', p12FilePath: ''
      });
    }

    const useApiFunc = props.action === 'edit' ? apis.updateSealManage({
      id: props.record?.id,
      ...theFormData,
      status: Number(status),
      ...otherData
    }) : apis.createSealManage({
      ...theFormData,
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