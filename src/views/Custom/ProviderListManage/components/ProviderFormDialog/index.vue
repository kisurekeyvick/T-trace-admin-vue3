<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1200"
    @close="cancel()"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="110"
      v-loading="formProps.loading"
    >
      <el-row :gutter="24">
        <el-col :span="8">
          <el-form-item label="供应商名称:" prop="name">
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
          <el-form-item label="法人:" prop="legalPerson">
            <el-input 
              v-model="formData.legalPerson"
              clearable
              placeholder="请输入"
            />
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="代理人:" prop="contacts">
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
          <el-form-item label="邮箱:" prop="email">
            <el-input 
              v-model="formData.email"
              clearable
              placeholder="请输入"
            />
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="邮政编码:" prop="postalCode">
              <el-input 
                placeholder="请输入"
                v-model="formData.postalCode"
                clearable
              />
            </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="风险等级" prop="riskLevel">
            <el-select 
              v-model="formData.riskLevel" 
              clearable 
              placeholder="请选择">
              <el-option
                v-for="dict in riskOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="风险处置措施:" prop="disposalMeasures">
            <el-input 
              :rows="3"
              type="textarea"
              placeholder="请输入"
              v-model="formData.disposalMeasures"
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

      <el-divider content-position="left">
        其他信息
      </el-divider>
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
import * as apis from '@/api/custom/providerList/index';
import { cloneDeep, omit, pick } from 'lodash-es';
import { validatePhone, validateEmail } from '@/utils/common';
import { getInitFormData } from './config';
import type { IFormData } from './config';


const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  riskOptions: any[]
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入企业名称', trigger: 'blur' }],
  legalPerson: [{  required: true, message: '请输入法人代表', trigger: 'blur' }],
  contacts: [{  required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{  required: true, message: '请输入正确的联系人手机号', trigger: 'blur', validator: validatePhone }],
  email: [{  required: false, message: '请输入正确的邮箱地址', trigger: ['blur'], validator: validateEmail }],
  address: [{  required: true, message: '请输入地址', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

watch(() => props.record, (record) => {
  if (record) {
    formData.value = {
      ...record
    };
  }
}, { immediate: true })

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

    formProps.value.loading = true;
    const useApiFunc = props.action === 'edit' ? apis.updateProvider({
      id: props.record?.id,
      ...formData.value,
    }) : apis.createProvider({
      ...formData.value,
    });

    useApiFunc.then(res => {
      if (res) {
          message.success('保存成功');
          emit('complete');
      }
    }).finally(() => {
      formProps.value.loading = false;
    });
  })
}
</script>
<script lang="ts">
export default { name: 'ProviderFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>