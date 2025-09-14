<template>
    <!-- TLJC JJ-02-8-002固体废弃物采样记录 -->
    <div class="TLJCJJ028002">
        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="110px"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="项目性质" 
                            prop="projectType"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.projectType"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="被测单位名称"
                            label-width="110px"
                            required
                        >
                            <template v-if="customerRef">
                                <el-tag 
                                class="elTagTaskItem"
                                type="success"
                                closable
                                @close="handleCustomerAction('clear')"
                                >{{ customerRef?.name }}</el-tag>
                            </template>

                            <el-button 
                                class="elTagTaskItem-editBtn"
                                type="primary" 
                                plain
                                size="small"
                                :icon="EditPen"  
                                circle
                                @click="handleCustomerAction('choose')"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样地点" 
                            prop="location"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.location"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="企业签字" 
                            prop="signature"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <SignaturePad 
                                v-model="formData.signature"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样工具" 
                            prop="sampleTool"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.sampleTool"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="联系人" 
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <span>{{ customerRef?.contacts }}</span>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="联系人电话" 
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <span>{{ customerRef?.phone }}</span>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="天气状况" 
                            prop="weatherConditions"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.weatherConditions">
                                <el-checkbox label="晴" value="晴" />
                                <el-checkbox label="阴" value="阴" />
                                <el-checkbox label="雨" value="雨" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样日期" 
                            prop="planSamplingDate"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-date-picker
                                v-model="formData.planSamplingDate"
                                type="datetime"
                                class="!w-350px"
                                placeholder="请选择时间"
                                format="YYYY-MM-DD HH:mm:ss"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <span></span>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="采样方法及来源" 
                            prop="methodSource"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <div class="">
                                <template v-if="factorMethodInfo?.name">
                                    <el-tag 
                                        class="elTagTaskItem"
                                        type="success"
                                        :closable="true"
                                        @close="handleFactorMethodAction('clear')"
                                    >{{ factorMethodInfo?.name }}</el-tag>
                                </template>

                                <el-button 
                                    class="elTagTaskItem-editBtn"
                                    type="primary" 
                                    plain
                                    size="small"
                                    :icon="EditPen"  
                                    circle
                                    @click="handleFactorMethodAction('choose')"
                                />
                            </div>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>

        <div class="TableFormRender" v-if="!activeTemplate.global && formJson">
            <TableFormRender 
                :formJson="formJson"
                :value="tableListData"
                :canRelease="canRelease"
                @change="handleTableFormChange"
                ref="BaseFormRef"
            />
        </div>

        <template v-if="chooseCustomerProps.show">
            <ChooseCustomerDialog 
                :title="chooseCustomerProps.title"
                :canAddCustomer="true"
                :choosedCustomer="chooseCustomerProps.choosedCustomer"
                @close="handleCustomerAction('close')"
                @complete="handleCustomerAction('complete', $event)"
            />
        </template>

        <template v-if="factorMethodChooseProps.show">
            <ChooseFactorMethodDialog
                :title="factorMethodChooseProps.title"
                :choosedFactor="factorMethodChooseProps.choosedFactor"
                :multiple="true"
                :range="{ min: 1, max: 10 }"
                @close="handleFactorMethodAction('close')"
                @complete="handleFactorMethodAction('complete', $event)"
            />
        </template>
    </div>
</template>
<script lang="ts" setup>
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import { TableFormRender } from '@/components/FormRender/index';
import SignaturePad from '@/components/SignaturePad/index.vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import ChooseFactorMethodDialog from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodDialog/index.vue';
import { cloneDeep } from 'lodash-es';
import { generateUUID } from '@/utils';
import dayjs from 'dayjs';
import type { IValue, ITemplateData } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';


/** 传递的参数 */
const props = defineProps<{
    value: any
    formJson: string;
    canRelease: boolean
    activeTemplate: ITemplateData
}>();

/** emit事件 */
const emit = defineEmits(['change', 'release']);

const formRef = ref<FormInstance>();
const TableFormRenderRef = ref<any>();
const formData = ref<any>({});
const tableListData = ref<any[]>([]);

/** 选择客户弹窗 */
const customerRef = ref<any>(null);
const chooseCustomerProps = ref<{
  show: boolean
  title: string
  choosedCustomer: any,
}>({
  show: false,
  title: '',
  choosedCustomer: null,
})

/**
 * @function
 * @desc 针对选择客户的操作
 */
const handleCustomerAction = (action: 'clear' | 'choose' | 'close' | 'complete', record: any) => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    customerRef.value = null;
  } else if (action === 'choose') {
    /** 选择的客户 */
    chooseCustomerProps.value = {
      show: true,
      title: '被测单位选择',
      choosedCustomer: cloneDeep(customerRef.value || null)
    };
  } else if (action === 'close') {
    /** 关闭选择客户 */
    chooseCustomerProps.value.show = false;
  } else if (action === 'complete') {
    chooseCustomerProps.value.show = false;
    customerRef.value = record;
  }
}

const factorMethodInfo = ref<any>({ name: '' });
const factorMethodChooseProps = ref<{ 
    show: boolean; title: string; choosedFactor: any }>({
    show: false,
    title: '',
    choosedFactor: null
});

const handleFactorMethodAction = (action: 'clear' | 'choose' | 'close' | 'complete', record?: number) => {
  if (action === 'clear') {
    factorMethodInfo.value.name = '';
  } else if (action === 'choose') {
    factorMethodChooseProps.value = {
      show: true,
      title: '选择方法因子',
      choosedFactor: []
    };
  } else if (action === 'close') {
    factorMethodChooseProps.value.show = false;
  } else if (action === 'complete') {
    factorMethodChooseProps.value.show = false;
    const choosedFactorMethod = record;
    if (Array.isArray(choosedFactorMethod)) {
        const nextName= choosedFactorMethod.map(i => i.name).join(',');
        factorMethodInfo.value = {
            name: `${factorMethodInfo.value.name}${factorMethodInfo.value.name ? ',' : ''}${nextName}`
        };
    }
  }
}

/**
 * @function
 * @desc 预览状态下，如果没有数据，这默认创建一些无值数据
 */
const initTableData = (formJson: string) => {
    const { meta: { itemFields } } = JSON.parse(formJson);
    if (Array.isArray(itemFields)) {
        const resultObj = {};
        itemFields.forEach(i => {
            Object.assign(resultObj, { [i.prop]: undefined });
        });
        tableListData.value = Array(3).fill('').map(() => ({
            uuid: generateUUID(),
            ...resultObj
        }));
    }
}

watch(() => [props.formJson, props.value], ([formJson, value]) => {
    if (formJson && value && Object.keys(value).length === 0) {
        /** 纯预览下 */
        initTableData(formJson as string);
    } else if (formJson && value && Object.keys(value).length > 0) {
        /** 如果存在数据 */
        const { common, items } = value as IValue;
        Object.assign(formData.value, JSON.parse(common));
        // const { methodSource } = formData.value;
        // if (methodSource) {
        //     factorMethodInfo.value.name = methodSource;
        // }
        tableListData.value = items || [];
    }
}, { immediate: true });

/**
 * @function
 * @desc 表单发生变化
 */
const handleTableFormChange = (event: any) => {
    const { action, record } = event;
    if (action === 'release') {
        emit('release', record);
    }
}

/**
 * @function
 * @desc todo 获取表单数据
 */
const onGetFormData = () => {
    return new Promise((resolve) => {
        formRef.value?.validateField().then( async (res) => {
            if (res) {
                const { samplingDate } = formData.value;
                const common = JSON.stringify({
                    ...cloneDeep(formData.value),
                    // samplingDate: samplingDate ? dayjs(samplingDate).format('YYYY-MM-DD') : '',
                });
                
                let items = [];
                if (TableFormRenderRef?.value) {
                    items = await TableFormRenderRef.value.onGetFormData();
                }

                resolve({ common, items });
            }
        });
    });
}

defineExpose({
  'onGetFormData': onGetFormData
});
</script>
<script lang="ts">
export default { name: "TLJCJJ028002" };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
