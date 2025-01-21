<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1300"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      v-loading="formProps.loading"
    >
      <el-form-item label="企业名称:" prop="name">
        <el-input 
          v-model="formData.name"
          maxlength="150"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="联系人" prop="contacts">
        <el-input 
          v-model="formData.contacts"
        />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input 
          v-model="formData.phone"
        />
      </el-form-item>
      <el-form-item label="地址" prop="address">
        <el-input 
          :rows="3"
          type="textarea"
          v-model="formData.address"
        />
      </el-form-item>
      <el-form-item label="采样点位" prop="pointLocation">
        <AMapSelect
          :data="formData.pointLocation"
          :canSearch="true"
          :canTool="true"
          width="100%"
          height="700px"
          @mapInit="handleMapInit"
          @change="handleAMapChange"
          ref="AMapRef"
        />
      </el-form-item>
      <!-- <el-form-item label="类型" prop="type">
        <el-select v-model="formData.type" clearable placeholder="请选择">
          <el-option
            v-for="dict in typeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item> -->
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import * as apis from '@/api/custom/customList/index';
import { getInitFormData } from './config';
import type { IFormData } from './config';
import { cloneDeep, omit, pick } from 'lodash-es';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import AMapSelect from '@/components/AMap/index.vue';
import type { IPointLocation } from '@/components/AMap/config';
import type { UploadProps } from 'element-plus';
import { validatePhone } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: IFormData
  action: 'add' | 'edit'
  title: string
  pointLocationOptions: any[]
  typeOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const AMapRef = ref<any>();

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入企业名称', trigger: 'blur' }],
  contacts: [{  required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{  required: true, message: '请输入正确的联系人手机号', trigger: 'blur', validator: validatePhone }],
  address: [{  required: true, message: '请输入地址', trigger: 'blur' }],
  // pointLocation: [{  required: true, message: '请选择', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
    if (record) {
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'contacts', 'phone', 'address', 'pointLocation'
        ])
      };
    }
}, { immediate: true })

/**
 * @function
 * @desc 地图初始化，编辑状态下，则自动定位
 */
const handleMapInit = () => {
  if (props.action === 'edit' && props.record.pointLocation) {
    const pointLocationList = JSON.parse(props.record.pointLocation);

    if (Array.isArray(pointLocationList) && pointLocationList.length > 0) {
      const { lng, lat } = pointLocationList[0].location;
      AMapRef.value.setMapMarkerList({
        positionList: pointLocationList,
        center: { lng, lat }
      });
    }
  }
}

/**
 * @function
 * @desc 完成地图选择
 */
const handleAMapChange = (data: IPointLocation[]) => {
  // formData.value.pointLocation = data;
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
 * @desc 表单提交
 */
const submit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    const pointLocation = AMapRef.value.getMapPointLocation();
    if (pointLocation.length === 0) {
      message.warning('请至少配置一个采样点位');
      return;
    }

    formProps.value.loading = true;
    const useApiFunc = props.action === 'edit' ? apis.updateCustomer({
      id: props.record?.id,
      ...formData.value,
      pointLocation: JSON.stringify(pointLocation)
    }) : apis.createCustomer({
      ...formData.value,
      pointLocation: JSON.stringify(pointLocation)
    });

    useApiFunc.then(res => {
      if (res) {
          ElMessage({
              message: '保存成功',
              type: 'success',
          });

          emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  });
}

onMounted(() => {

})
</script>
<script lang="ts">
export default { name: 'CustomFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>