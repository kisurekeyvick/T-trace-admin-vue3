<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1100"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="100"
      v-loading="formProps.loading"
    >
      <el-tabs
        v-model="activeName"
        type="border-card"
      >
        <el-tab-pane label="基础信息" name="baseInfo">
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="企业名称:" prop="name">
                <el-input 
                  v-model="formData.name"
                  maxlength="150"
                  show-word-limit
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="法人代表:" prop="legalRepresentative">
                <el-input 
                  v-model="formData.legalRepresentative"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="联系人:" prop="contacts">
                <el-input 
                  v-model="formData.contacts"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="传真:" prop="facsimile">
                <el-input 
                  v-model="formData.facsimile"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="联系电话:" prop="phone">
                <el-input 
                  v-model="formData.phone"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="固定电话:" prop="landline">
                <el-input 
                  v-model="formData.landline"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="邮箱:" prop="email">
                <el-input 
                  v-model="formData.email"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="邮政编码:" prop="zipCode">
                  <el-input 
                    placeholder="请输入"
                    v-model="formData.zipCode"
                    clearable
                  />
                </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="地址:" prop="address">
                <el-input 
                  :rows="3"
                  type="textarea"
                  placeholder="请输入"
                  v-model="formData.address"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="开票单位名称:" prop="invoiceCompanyName">
                <el-input 
                  v-model="formData.invoiceCompanyName"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="开票税号:" prop="invoiceTax">
                <el-input 
                  v-model="formData.invoiceTax"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="开票单位地址:" prop="invoiceCompanyAddress">
                <el-input 
                  v-model="formData.invoiceCompanyAddress"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="开票开户银行:" prop="invoiceBank">
                <el-input 
                  v-model="formData.invoiceBank"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="开票银行账户:" prop="invoiceBankAccount">
                <el-input 
                  v-model="formData.invoiceBankAccount"
                  clearable
                  placeholder="请输入"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-tab-pane>
        <el-tab-pane label="点位信息" name="pointInfo">
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item label="" prop="pointLocation">
                <div class="pointLocationBox">
                  <div class="pointLocationBox-btnList">
                    <el-button
                        type="primary" :icon="Plus" 
                        @click="handleAddPoint"
                    >新增点位</el-button>
                  </div>

                  <div class="pointLocationBox-tableBox" v-if="formData.pointLocation.length > 0">
                    <el-table
                      :data="formData.pointLocation"
                      stripe 
                      border
                      max-height="400"
                      style="width: 100%"
                    >
                      <el-table-column align="left" fixed width="250" label="坐标名称" prop="label">
                        <template #default="scope">
                          <el-input 
                            v-model="scope.row.label"
                            maxlength="100"
                            show-word-limit
                          />
                        </template>
                      </el-table-column>

                      <el-table-column align="left" label="标注内容" prop="content">
                        <template #default="scope">
                          <el-input 
                            v-model="scope.row.content"
                            maxlength="500"
                            show-word-limit
                            :rows="1"
                            type="textarea"
                          />
                        </template>
                      </el-table-column>

                      <el-table-column
                        fixed="right" 
                        label="操作" align="center" 
                        prop="type" width="100"
                      >
                        <template #default="scope">
                          <el-tooltip
                            effect="dark"
                            content="删除"
                            placement="top-start"
                          >
                            <el-button
                              type="danger" size="small" :icon="Delete" circle 
                              @click="handleDeletePoint(scope.$index)"
                            />
                          </el-tooltip>
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </div>

                <!-- <AMapSelect
                  :data="formData.pointLocation"
                  :canSearch="true"
                  :canTool="true"
                  width="100%"
                  height="700px"
                  @mapInit="handleMapInit"
                  @change="handleAMapChange"
                  ref="AMapRef"
                /> -->
              </el-form-item>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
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
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import AMapSelect from '@/components/AMap/index.vue';
import type { IPointLocation } from '@/components/AMap/config';
import type { UploadProps } from 'element-plus';
import { validatePhone, validateEmail } from '@/utils/common';
import { initPointFormData } from './config';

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

const activeName = ref<'baseInfo' | 'pointInfo'>('baseInfo');

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const AMapRef = ref<any>();

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入企业名称', trigger: 'blur' }],
  // legalRepresentative: [{  required: true, message: '请输入法人代表', trigger: 'blur' }],
  contacts: [{  required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{  required: true, message: '请输入正确的联系人手机号', trigger: 'blur', validator: validatePhone }],
  email: [{  required: false, message: '请输入正确的邮箱地址', trigger: ['blur'], validator: validateEmail }],
  address: [{  required: true, message: '请输入地址', trigger: 'blur' }],
  // pointLocation: [{  required: true, message: '请选择', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record: any) => {
    if (record) {
      // 'pointLocation'
      //@ts-ignore
      formData.value = {
        ...pick(record, [
          'name', 'contacts', 'phone', 'address',
          'facsimile', 'email', 'invoiceCompanyName',
          'invoiceTax', 'invoiceCompanyAddress', 'invoiceBank',
          'invoiceBankAccount', 'legalRepresentative', 'landline', 'zipCode'
        ]),
        pointLocation: JSON.parse(record?.pointLocation || '[]')
      };
    }
}, { immediate: true })

/**
 * @function
 * @desc 地图初始化，编辑状态下，则自动定位
 */
// const handleMapInit = () => {
//   if (props.action === 'edit' && props.record.pointLocation) {
//     const pointLocationList = JSON.parse(props.record.pointLocation);

//     if (Array.isArray(pointLocationList) && pointLocationList.length > 0) {
//       const { lng, lat } = pointLocationList[0].location;
//       AMapRef.value.setMapMarkerList({
//         positionList: pointLocationList,
//         center: { lng, lat }
//       });
//     }
//   }
// }

/**
 * @function
 * @desc 完成地图选择
 */
const handleAMapChange = (data: IPointLocation[]) => {
  // formData.value.pointLocation = data;
}

/**
 * @function
 * @desc 新增点位
 */
const handleAddPoint = () => {
  formData.value.pointLocation.unshift(initPointFormData());
}

/**
 * @function
 * @desc 删除点位
 */
const handleDeletePoint = (index: number) => {
  formData.value.pointLocation.splice(index, 1);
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

    const { pointLocation } = formData.value
    // const pointLocation = AMapRef.value.getMapPointLocation();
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