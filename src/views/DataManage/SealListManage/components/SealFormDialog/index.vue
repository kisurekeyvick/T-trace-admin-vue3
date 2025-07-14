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
      <el-tabs
        v-model="activeName"
        type="card"
      >
        <el-tab-pane label="基础配置" name="baseData">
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
        </el-tab-pane>
        <el-tab-pane label="证书" name="certificateData">
          <div 
            class="uploadCertificateBox"
            :class="[
              formData.p12FilePath ? 'success' : ''
            ]"
            v-loading="isGenerate"
          >
            <div class="uploadCertificateBox-alert">
              <el-alert
                class="mb-15px"
                :closable="false"
                type="warning"
                show-icon
                title="本工具仅用于便捷生成符合条件的电子签章证书，无法保证证书法律效力。如需更安全、可靠的证书，请使用 CA 机构发行的证书。"
              />
            </div>

            <div class="uploadCertificateBox-alert" v-if="formData.p12FilePath">
              <el-alert
                class="mb-15px"
                :closable="false"
                type="success"
                show-icon
                title="证书已生成"
              />
            </div>

            <el-row :gutter="24">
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
                <el-form-item label=" ">
                  <div class="centerBtn">
                    <el-button 
                      :disabled="disableGC"
                      type="primary" 
                      @click="handleGenerate">
                      {{ formData.p12FilePath ? '重新生成证书' : '生成证书' }}
                    </el-button>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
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
import { Plus, Delete, Flag, EditPen, Check } from '@element-plus/icons-vue';
import * as apis from '@/api/data/dataSeal/index';
import { defaultProps } from '@/utils/tree'
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import ChooseUserDialog from '@/views/system/user/components/ChooseUserDialog/index.vue';
import { useUpload } from '@/components/UploadFile/src/useUpload';
import { getInitFormData, generateCertificateInfo } from './config';
import type { IFormData } from './config';

const message = useMessage();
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

const activeName = ref('baseData');

/** 是否处于证书生成中 */
const isGenerate = ref<boolean>(false);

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
  alias: [{ required: true, message: '请输入证书别名', trigger: 'blur' }],
  keystorePass: [{ required: true, message: '请输入Keystore密码', trigger: 'blur' }],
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
 * @desc 是否能够点击生成证书
 */
const disableGC = computed(() => {
  const { alias, keystorePass } = formData.value;
  if (alias && keystorePass) {
    return false;
  }

  return true;
})

/**
 * @function
 * @desc 生成证书
 *       (1) 通过alias、keystorePass生成blob文件
 *       (2) 调用上传接口，返回res.data
 *       (3) 更新formData的p12FilePath
 */
const handleGenerate = async () => {
  const { blob } = generateCertificateInfo(formData.value);
  isGenerate.value = true;
  await httpRequest({
    //@ts-ignore
    file: blob,
  }).then((res: any) => {
    if (res.code === 0) {
      message.success('证书生成成功！');
      const p12FilePath = res.data;
      formData.value.p12FilePath = p12FilePath;
    }
  }).finally(() => {
    isGenerate.value = false;
  });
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

  if (!formData.value.p12FilePath) {
    message.warning('请生成证书');
    return;
  }
  
  formRef.value?.validate( async (valid) => {
    if (!valid) {
      return;
    }

    const isValid = await validBeforeSubmit();
    if (!isValid) {
      message.warning('证书校验不通过，请重新生成');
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