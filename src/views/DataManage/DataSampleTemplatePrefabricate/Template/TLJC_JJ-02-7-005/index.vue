<template>
    <!-- TLJC JJ-02-7-005室内噪声测量原始记录2024.07.16 -->
    <div class="TLJCJJ027005">
        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="110px"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="项目名称" 
                            prop="projectName"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.projectName"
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
                            label="测试日期" 
                            prop="testDate"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-date-picker
                                v-model="formData.testDate"
                                type="datetime"
                                class="!w-350px"
                                placeholder="请选择时间"
                                format="YYYY-MM-DD HH:mm:ss"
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
                            label="功能类型" 
                            prop="functionType"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.functionType"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="测试周期" 
                            prop="testCycle"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.testCycle" 
                                controls-position="right" 
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="温度" 
                            prop="temperature"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.temperature" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>℃</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="湿度" 
                            prop="humidity"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.humidity" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>％</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="16" class="baseFormCol">
                        <el-form-item 
                            label="测试方法及来源" 
                            prop="sampleMetod"
                            label-width="120px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.sampleMetod"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12" class="baseFormCol">
                        <el-form-item 
                            label="测试仪器名称及编号" 
                            prop="testInstrument"
                            label-width="140px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.testInstrument"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12" class="baseFormCol">
                        <el-form-item 
                            label="校准器名称及编号" 
                            prop="calibrationInstrument"
                            label-width="140px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.calibrationInstrument"
                                placeholder="请输入"
                                clearable
                            />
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
    </div>
</template>
<script lang="ts" setup>
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import { TableFormRender } from '@/components/FormRender/index';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
// import ChooseFactorMethodDialog from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodDialog/index.vue';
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
export default { name: "TLJCJJ027005" };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
