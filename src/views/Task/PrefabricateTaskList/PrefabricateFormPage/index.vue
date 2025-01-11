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
          <el-form-item label="检测因子:" prop="detectionFactor">
            <el-select v-model="formData.detectionFactor" clearable placeholder="请选择">
              <el-option
                v-for="dict in typeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="仪器类型:" prop="apparatusType">
            <el-select v-model="formData.apparatusType" clearable placeholder="请选择">
              <el-option
                v-for="dict in apparatusTypeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="人员资质:" prop="certification">
            <el-select 
              v-model="formData.certification" 
              clearable 
              multiple
              placeholder="请选择">
              <el-option
                v-for="dict in certificationOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="地点:" prop="location">
            地图选择
          </el-form-item>
          <el-form-item label="样品类型:" prop="sample">
            <el-select 
              v-model="formData.sample" 
              clearable 
              multiple
              placeholder="请选择">
              <el-option
                v-for="dict in sampleTypeOptions"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item>
            <div class="footer">
              <el-button @click="cancel()">取消</el-button>
              <el-button :loading="loading" type="primary" @click="submit()">提交</el-button>
            </div>
          </el-form-item>
        </el-form>
      </div>
      <div class="map-control">

      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import type { FormInstance, FormRules } from 'element-plus';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { IOptions } from './config';

const message = useMessage();
const router = useRouter();

const factorOptions = ref<IOptions>([]);
const apparatusTypeOptions = ref<IOptions>([]);
const certificationOptions = ref<IOptions>([]);
const sampleTypeOptions = ref<IOptions>([]);

/** 表单数据 */
const formRef = ref<FormInstance>();
const formData = reactive<any>({
  detectionFactor: '',
  apparatusType: '',
  certification: '',
  location: '',
  sample: '',
});
const formRule = reactive<FormRules<any>>({
  detectionFactor: [{  required: true, message: '请选择', trigger: 'blur' }],
  apparatusType: [{  required: true, message: '请选择', trigger: 'blur' }],
  certification: [{  required: true, message: '请选择', trigger: 'blur' }],
  sample: [{  required: true, message: '请选择', trigger: 'blur' }],
});
const loading = ref(false);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  router.replace('/task/prefabricateTaskList');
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