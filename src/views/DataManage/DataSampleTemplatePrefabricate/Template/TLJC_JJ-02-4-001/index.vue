<template>
    <!-- TLJC JJ-02-4-001污染物采样现场测试记录 -->
    <div class="TLJCJJ021001">
        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="150px"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="项目名称:" 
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
                            label="被测单位名称:" 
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
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="工况负荷:" 
                            prop="WorkingCondition"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.WorkingCondition" 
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
                            prop="cycle"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.cycle" 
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
                            prop="atmosphericPressure"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.atmosphericPressure" 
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
                            prop="sampleDate"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-date-picker
                                v-model="formData.sampleDate"
                                type="datetime"
                                class="!w-350px"
                                placeholder="请选择时间"
                                format="YYYY-MM-DD HH:mm:ss"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol" />
                    <el-col :span="12" class="baseFormCol">
                        <el-form-item 
                            label="采样仪器名称及编号:" 
                            prop="sampleInstrumentName"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.sampleInstrumentName"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12" class="baseFormCol">
                        <el-form-item 
                            label="采样方法及来源:" 
                            prop="method"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <div class="">
                                <template v-if="factorMethodInfo">
                                    <el-tag 
                                        class="elTagTaskItem"
                                        type="success"
                                        :closable="true"
                                        @close="handleFactorMethodAction('clear')"
                                    >{{ factorMethodInfo?.detectionName }}</el-tag>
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
                    :multiple="false"
                    @close="handleFactorMethodAction('close')"
                    @complete="handleCompleteFactorMethodChoose"
                />
            </template>
        </div>
        <div class="TableFormRender">
            <TableFormRender 
                :formJson="formJson"
                :value="formData.items"
                :canRelease="canRelease"
                @change="handleTableFormChange"
                ref="TableFormRenderRef"
            />
        </div>
    </div>
</template>
<script lang="ts" setup>
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import { TableFormRender } from '@/components/FormRender/index';
import ChooseFactorMethodDialog from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodDialog/index.vue';
import { cloneDeep } from 'lodash-es';
import { generateUUID } from '@/utils'
import type { IValue } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';

/** 传递的参数 */
const props = defineProps<{
    value: IValue
    formJson: string;
    canRelease: boolean
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const formRef = ref<FormInstance>();
const TableFormRenderRef = ref<any>();
const formData = ref<IValue>({
    /** 头部表单数据 */
    common: {},
    /** table表单数据 */
    items: []
});

const factorMethodInfo = ref<any>(null);
const factorMethodChooseProps = ref<{ 
    show: boolean; title: string; choosedFactor: any }>({
    show: false,
    title: '',
    choosedFactor: null
});

const handleFactorMethodAction = (action: 'clear' | 'choose' | 'close', index?: number) => {
  if (action === 'clear') {
    factorMethodInfo.value.splice(index!, 1)
  } else if (action === 'choose') {
    factorMethodChooseProps.value = {
      show: true,
      title: '选择方法因子',
      choosedFactor: factorMethodInfo.value
    }
  } else if (action === 'close') {
    factorMethodChooseProps.value.show = false
  }
}

const handleCompleteFactorMethodChoose = (choosedFactorMethod: any) => {
  handleFactorMethodAction('close');
  if (choosedFactorMethod) {
    const { detectionFactor, id } = choosedFactorMethod;
    factorMethodInfo.value = {
        id, detectionName: detectionFactor['detectionName']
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

        formData.value.items = Array(3).fill('').map(() => ({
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
        formData.value = {
            common: common || {},
            items: items || []
        };
    }
}, { immediate: true });

const handleTableFormChange = (e: any) => {
    
}

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
    return new Promise((resolve) => {
        formRef.value?.validateField().then((res) => {
            if (res) {
                const common = cloneDeep(formData.value);
                const items = TableFormRenderRef.value.onGetFormData();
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
