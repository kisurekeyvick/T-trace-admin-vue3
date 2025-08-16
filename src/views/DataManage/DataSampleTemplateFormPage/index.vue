<template>
    <div class="DataSampleTemplateForm" v-loading="loading">
        <p class="DataSampleTemplateForm-title">
            {{ title }}
        </p>

        <el-tabs v-model="activeTab" type="card">
            <el-tab-pane label="基础信息" name="baseDetail">
                <div class="baseDetailForm">
                    <el-form
                        ref="formRef"
                        :model="formData"
                        :rules="formRule"
                        :disabled="disable"
                        :label-width="125"
                    >
                        <el-row :gutter="24">
                            <el-col :span="24">
                                <el-form-item label="模版名称:" prop="name">
                                    <el-input
                                        v-model="formData.name"
                                        class="!w-240px"
                                        clearable
                                        placeholder="请输入"
                                    />
                                </el-form-item>
                            </el-col>
                            <el-col :span="24">
                                <el-form-item label="模版类型:" prop="sampleTypeId">
                                    <el-tree-select
                                        v-model="formData.sampleTypeId"
                                        :data="sampleTypeOptions"
                                        check-strictly
                                        clearable
                                        filterable
                                        :render-after-expand="false"
                                        class="!w-240px" 
                                    />
                                </el-form-item>
                            </el-col>
                            <template v-if="actionRef === 'add'">
                                <el-col :span="24">
                                    <el-form-item label="是否全局模板:" prop="global">
                                        <el-switch 
                                            v-model="formData.global" 
                                            inline-prompt
                                            active-text="是"
                                            inactive-text="否"  
                                        />
                                    </el-form-item>
                                </el-col>
                            </template>
                            <el-col :span="24">
                                <el-form-item label="模板文件:" prop="filePath">
                                    <el-upload
                                        :action="uploadUrl"
                                        :http-request="httpRequest"
                                        :show-file-list="false"
                                        :on-success="handleUploadSuccess"
                                    >
                                        <el-button type="primary">上传文件</el-button>
                                    </el-upload>
                                    <span v-if="formData.filePath" class="ml-2">{{ formData.filePath }}</span>
                                </el-form-item>
                            </el-col>
                            <el-col :span="24">
                                <el-form-item label="表单路径:" prop="componentPath">
                                    <el-input
                                        v-model="formData.componentPath"
                                        class="!w-240px"
                                        clearable
                                        placeholder="请输入"
                                    />
                                </el-form-item>
                            </el-col>
                            <el-col :span="24">
                                <el-form-item label="备注:" prop="remark">
                                    <el-input
                                        :rows="5"
                                        type="textarea"
                                        v-model="formData.remark"
                                        placeholder="请输入备注"
                                        clearable
                                    />
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>

                    <template v-if="factorMethodChooseProps.show">
                        <ChooseFactorMethodDialog 
                            :title="factorMethodChooseProps.title"
                            :choosedFactor="factorMethodChooseProps.choosedFactor"
                            :multiple="true"
                            :range="{ min: 1, max: Infinity }"
                            @close="handleFactorMethodAction('close')"
                            @complete="handleCompleteFactorMethodChoose"
                        />
                    </template>
                </div>
            </el-tab-pane>
            <el-tab-pane label="结构信息" name="schemaMeta">
                <el-scrollbar height="400px">
                    <pre><code v-dompurify-html="highlightedSchemaMeta" class="hljs"></code></pre>
                </el-scrollbar>
            </el-tab-pane>
        </el-tabs>
        
        <div class="footer">
            <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
            <el-button type="primary" class="big-btn" @click="handleSave()">保存</el-button>
        </div>
    </div>
</template>
<script lang="ts" setup>
import VueCodemirror from '@/components/Codemirror/index.vue';
import { Plus, Delete, Flag, EditPen } from '@element-plus/icons-vue';
import * as apis from '@/api/data/dataSampleTemplate/index';
import { useRouter } from 'vue-router';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import ChooseFactorMethodDialog from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodDialog/index.vue';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { type FormInstance, type FormRules } from 'element-plus';
import { buildTitle, getInitFormData, getFormRule } from './config';
import type { IFormData, IOptions } from './config';
import { cloneDeep, pick } from 'lodash-es';
import { useUpload } from '@/components/UploadFile/src/useUpload';
import hljs from 'highlight.js';
import 'highlight.js/styles/github.css';
import json from 'highlight.js/lib/languages/json';

const message = useMessage();
const router = useRouter();
hljs.registerLanguage('json', json);

const { uploadUrl, httpRequest } = useUpload();
const schemaMeta = ref<any>({});
const highlightedSchemaMeta = computed(() => {
  const code = schemaMeta.value ? JSON.stringify(schemaMeta.value, null, 2) : '';
  return hljs.highlight(code, { language: 'json', ignoreIllegals: true }).value || '&nbsp;';
});
const handleUploadSuccess = (res: any) => {
  if (res.code === 0) {
    formData.filePath = res.data;
    message.success('上传成功');
  }
};

/** 当前的Tab */
const activeTab = ref('baseDetail');
/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);

/** 新增/编辑 */
const actionRef = ref<'add' | 'edit' | 'view'>('add');
const formIdRef = ref<string>('');

/** 实例 */
const title = ref<string>('');
const disable = ref<boolean>(true);
/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>(getFormRule());
const loading = ref<boolean>(false);

/** 方法因子选择，弹窗 */
const factorMethodInfo = ref<any[]>([]);
const factorMethodChooseProps = ref<{
  show: boolean
  title: string
  choosedFactor: any,
}>({
  show: false,
  title: '',
  choosedFactor: null,
});

const templateJsonChange = (e: any) => {
    debugger
}

/**
 * @function
 * @desc 取消
 */
const handleCancel = () => {
  history.go(-1);
}

/**
 * @function
 * @desc 因子方法操作
 */
const handleFactorMethodAction = (action: 'clear' | 'choose' | 'close', index?: number) => {
    if (action === 'clear') {
        /** 移除某个方法因子 */
        factorMethodInfo.value.splice(index!, 1);
    } else if (action === 'choose') {
        /** 开始选择方法因子 */
        factorMethodChooseProps.value = {
            show: true,
            title: '选择方法因子',
            choosedFactor: cloneDeep(factorMethodInfo.value)
        };
    } else if (action === 'close') {
        /** 关闭选择方法因子 */
        factorMethodChooseProps.value.show = false;
    }
}

/**
 * @function
 * @desc 完成选择方法因子
 */
const handleCompleteFactorMethodChoose = (choosedFactorMethod: any[]) => {
    handleFactorMethodAction('close');
    if (choosedFactorMethod.length > 0) {
        console.log('选择的方法因子:', choosedFactorMethod)
        factorMethodInfo.value = cloneDeep(choosedFactorMethod).map(item => {
            const { detectionFactor, id } = item;
            return {
                id,
                detectionName: detectionFactor['detectionName'],
            }
        });
    }
}

/**
 * @function
 * @desc 加载详情数据
 */
const laodDetail = () => {
    if (actionRef.value !== 'add') {
        apis.getSampleTemplateDetail({ id: formIdRef.value }).then(res => {
            Object.assign(formData, {
                ...pick(res, [
                    'name', 'sampleTypeId', 'global', 'remark', 'filePath', 'componentPath',
                ])
            });
            schemaMeta.value = res.schemaMeta ? (typeof res.schemaMeta === 'string' ? JSON.parse(res.schemaMeta) : res.schemaMeta) : {};

            factorMethodInfo.value = (res.productDetections || []).map(item => {
                return {
                    ...item
                }
            });
        })
    }
}

/**
 * @function
 * @desc 保存
 */
const handleSave = async (status?: string) => {
    formRef.value?.validate().then(values => {
        const target = flatSampleTypeOptions.value.find(item => item.value === formData.sampleTypeId);
        const payload = {
            ...formData,
            ...target && {
                sampleTypeName: target.label
            },
        };

        loading.value = true;
        const useApi = actionRef.value === 'add' ? 
            apis.createSampleTemplate(payload) : apis.updateSampleTemplate({
                ...payload,
                id: Number(formIdRef.value)
            });
        
        useApi.then((res) => {
            if (res) {
                message.success('保存成功');
                handleCancel();
            }
        }).finally(() => {
            loading.value = false;
        });
    });
}

/**
 * @function
 * @desc 合同详情/编辑的参数获取
 */
const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value;
  const { action, formId } = query as any;
  formIdRef.value = formId || '';
  actionRef.value = action || 'add';
  disable.value = ['view'].includes(actionRef.value);
}

/**
 * @function
 * @desc 详情/编辑的参数获取
 */
const updateQueryParams = () => {
    updateQueryParamsByRouter();
    title.value = buildTitle(actionRef.value);
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  const sampleTypePayload = {
    pageNo: 1,
    pageSize: -1
  };

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

onMounted(() => {
  updateQueryParams();
  loadDictData();
  laodDetail();
})
</script>
<script lang="ts">
export default { name: 'DataSampleTemplateFormPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>