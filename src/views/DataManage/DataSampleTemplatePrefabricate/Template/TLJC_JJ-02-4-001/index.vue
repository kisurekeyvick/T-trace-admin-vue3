<template>
    <!-- TLJC JJ-02-4-001污染物采样现场测试记录 -->
    <div class="TLJCJJ024001">
        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="150px"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="项目性质:" 
                            prop="testType"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.testType"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="被测单位名称:" 
                            prop="customerName"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.customerName"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="工艺设备名称及型号:" 
                            prop="processDevice"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.processDevice"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :sm="8" class="baseFormCol">
                        <el-form-item label="属性:" prop="attribute">
                            <el-select  
                                v-model="formData.attribute" 
                                clearable 
                                :multiple="false"
                                placeholder="请选择"
                            >
                                <el-option label="无" value="无" />
                                <el-option label="出口" value="出口" />
                                <el-option label="进口" value="进口" />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :sm="8" class="baseFormCol">
                        <el-form-item label="采样位置:" prop="samplingPosition">
                            <el-input 
                                v-model="formData.samplingPosition"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="工况负荷:" 
                            prop="load"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.load" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>%</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="测试周期:" 
                            prop="testPeriod"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.testPeriod" 
                                controls-position="right" 
                                :precision="0"
                                :max="200"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="环境温度:" 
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
                            label="大气压:" 
                            prop="pressure"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.pressure" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>Kpa</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样日期:" 
                            prop="samplingDate"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-date-picker
                                v-model="formData.samplingDate"
                                type="datetime"
                                class="!w-350px"
                                placeholder="请选择时间"
                                format="YYYY-MM-DD HH:mm:ss"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样仪器名称及编号:" 
                            prop="samplingInstrument"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.samplingInstrument"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol" />
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="采样方法及来源:" 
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

            <template v-if="factorMethodChooseProps.show">
                <ChooseFactorMethodDialog
                    :title="factorMethodChooseProps.title"
                    :choosedFactor="factorMethodChooseProps.choosedFactor"
                    :multiple="true"
                    :range="{ min: 1, max: 10 }"
                    @close="handleFactorMethodAction('close')"
                    @complete="handleCompleteFactorMethodChoose"
                />
            </template>
        </div>
        <div class="TableFormRender" v-if="!activeTemplate.global">
            <TableFormRender 
                :formJson="formJson"
                :value="formItems"
                :canRelease="canRelease"
                @change="handleTableFormChange"
                ref="TableFormRenderRef"
            />
        </div>
    </div>
</template>
<script lang="ts" setup>
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import { FormInstance } from 'element-plus';
import { TableFormRender } from '@/components/FormRender/index';
import ChooseFactorMethodDialog from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodDialog/index.vue';
import { cloneDeep } from 'lodash-es';
import { generateUUID } from '@/utils';
import dayjs from 'dayjs';
import type { IValue, ITemplateData } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';

/** 传递的参数 */
const props = defineProps<{
    value: IValue
    formJson: string;
    canRelease: boolean
    activeTemplate: ITemplateData
}>();

/** emit事件 */
const emit = defineEmits(['change', 'release']);

const formRef = ref<FormInstance>();
const TableFormRenderRef = ref<any>();
const formData = ref<any>({});
const formItems = ref<any[]>([]);

const factorMethodInfo = ref<any>({ name: '' });
const factorMethodChooseProps = ref<{ 
    show: boolean; title: string; choosedFactor: any }>({
    show: false,
    title: '',
    choosedFactor: null
});

const handleFactorMethodAction = (action: 'clear' | 'choose' | 'close', index?: number) => {
  if (action === 'clear') {
    factorMethodInfo.value.name = '';
  } else if (action === 'choose') {
    factorMethodChooseProps.value = {
      show: true,
      title: '选择方法因子',
      choosedFactor: []
    }
  } else if (action === 'close') {
    factorMethodChooseProps.value.show = false
  }
}

const handleCompleteFactorMethodChoose = (choosedFactorMethod: any[]) => {
  handleFactorMethodAction('close');
  if (Array.isArray(choosedFactorMethod)) {
    const nextName= choosedFactorMethod.map(i => i.name).join(',');
    factorMethodInfo.value = {
        name: `${factorMethodInfo.value.name}${factorMethodInfo.value.name ? ',' : ''}${nextName}`
    };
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
            Object.assign(resultObj, { [i]: undefined });
        });

        formItems.value = Array(3).fill('').map(() => ({
            uuid: generateUUID(),
            ...resultObj
        }));
    }
}

watch(() => [props.formJson, props.value], ([formJson, value]) => {
    if (formJson && value && Object.keys(value).length === 0) {
        /** 纯预览下 */
        initTableData(formJson as string);
        // const { nextFormData, nextFormConfigList } = parseBaseFormJson(formJson, props.value);
        // formData.value = nextFormData;
        // formConfigList.value = nextFormConfigList;
    } else if (formJson && value && Object.keys(value).length > 0) {
        /** 如果存在数据 */
        const { common, items } = value as IValue;
        Object.assign(formData.value, JSON.parse(common));
        const { methodSource } = formData.value;
        if (methodSource) {
            factorMethodInfo.value.name = methodSource;
        }
        formItems.value = items || [];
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
 * @desc 获取表单数据
 */
const onGetFormData = () => {
    return new Promise((resolve) => {
        formRef.value?.validateField().then( async (res) => {
            if (res) {
                const { samplingDate } = formData.value;
                const common = JSON.stringify({
                    ...cloneDeep(formData.value),
                    samplingDate: samplingDate ? dayjs(samplingDate).format('YYYY-MM-DD') : '',
                    methodSource: factorMethodInfo?.value?.name || ''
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
export default { name: "TLJCJJ024001" };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
