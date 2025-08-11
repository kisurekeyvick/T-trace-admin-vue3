<template>
    <div class="BaseFormRender">
        <el-form
            ref="formRef"
            :model="formData"
            label-width="80px"
            v-loading="formLoading"
        >
            <el-row gutter="24" class="baseFormRow">
                <template v-for="(item, index) in formConfigList" :key="index">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            :label="item.label" 
                            :prop="item.prop"
                            :rules="[{ required: item.required, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <template v-if="FormControlEnum.text === item.type">
                                <span>{{ formData[item.prop] }}</span>
                            </template>
                            <template v-else-if="FormControlEnum.input === item.type">
                                <el-input 
                                    v-model="formData[item.prop]"
                                    placeholder="请输入"
                                    clearable
                                />
                            </template>
                            <template v-else-if="FormControlEnum.number === item.type">
                                <el-input-number 
                                    v-model="formData[item.prop]" 
                                    controls-position="right" 
                                    clearable
                                />
                            </template>
                            <template v-else-if="FormControlEnum.select === item.type">
                                <el-select 
                                    v-model="formData[item.prop]"  
                                    placeholder="请选择" 
                                    clearable
                                    :class="item.formControlConfig.class || ''"
                                >
                                    <el-option
                                    v-for="dict in item.formControlConfig.options"
                                    :key="dict.value"
                                    :label="dict.label"
                                    :value="dict.value"
                                    />
                                </el-select>
                            </template>
                            <template v-else-if="FormControlEnum.radio === item.type">
                                <el-radio-group 
                                    v-model="formData[item.prop]" 
                                >
                                    <template v-for="(dict, itemIndex) in item.formControlConfig.options" :key="itemIndex">
                                        <el-radio :value="dict.value">{{ dict.label }}</el-radio>
                                    </template>
                                </el-radio-group>
                            </template>
                            <template v-else-if="FormControlEnum.treeSelect === item.type">
                                <el-tree-select
                                    v-model="formData[item.prop]"
                                    :data="item.formControlConfig.options"
                                    :render-after-expand="false"
                                    clearable
                                />
                            </template>
                            <template v-else-if="FormControlEnum.switch === item.type">
                                <el-switch v-model="formData[item.prop]" />
                            </template>
                            <template v-else-if="FormControlEnum.datePicker === item.type">
                                <el-date-picker
                                    v-model="formData[item.prop]"
                                    :type="item.formControlConfig.type"
                                    :class="item.formControlConfig.class || ''"
                                    placeholder="请选择"
                                    clearable
                                />
                            </template>
                            <template v-else-if="FormControlEnum.timePicker === item.type">
                                <el-time-picker
                                    v-model="formData[item.prop]"
                                    placeholder="请选择"
                                    :class="item.formControlConfig.class || ''"
                                    clearable
                                />
                            </template>
                        </el-form-item>
                    </el-col>
                </template>
            </el-row>
        </el-form>
    </div>
</template>
<script lang="ts" setup>
import type { FormInstance } from 'element-plus';
import { cloneDeep } from 'lodash-es';
import { FormControlEnum, parseBaseFormJson } from './config';
import type { IBaseForm } from './config';

/** 传递的参数 */
const props = defineProps<{
    formJson: string;
    value: any
}>();

const loading = ref(false);
const formRef = ref<FormInstance>();
const formData = ref({});
const formConfigList = ref([]);

watch(() => [props.formJson, props.value], ([formJson]) => {
    if (formJson) {
        const { nextFormData, nextFormConfigList } = parseBaseFormJson(formJson, props.value);
        formData.value = nextFormData;
        formConfigList.value = nextFormConfigList;
    }
}, { immediate: true });

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
    return new Promise((resolve) => {
        formRef.value?.validateField().then((res) => {
            if (res) {
                resolve(cloneDeep(formData.value));
            }
        });
    });
}

defineExpose({
  'onGetFormData': onGetFormData
});
</script>
<script lang="ts">
export default { name: "BaseForm" };
</script>
<style lang="scss" scoped>
$borderColor: #ebeef5;

.BaseFormRender {
    margin-bottom: 20px;
    padding: 0 12px;

    .baseFormRow {
        border: 1px solid $borderColor;
    }

    .baseFormCol {
        border-right: 1px solid $borderColor;
        border-bottom: 1px solid $borderColor;

        ::v-deep {
            .el-form-item {
                margin: 6px 0 !important;
            }
        } 
    }
}
</style>
