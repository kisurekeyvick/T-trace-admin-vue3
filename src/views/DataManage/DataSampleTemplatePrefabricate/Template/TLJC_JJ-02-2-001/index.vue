<template>
    <!-- TLJC JJ-02-2-001炉窑情况登记表 -->
    <div class="TLJCJJ022001">
        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="110px"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="被测单位名称"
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
                            label="地址" 
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <span>{{ customerRef?.address }}</span>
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
                            label="填表日期" 
                            prop="fillFormDate"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-date-picker
                                v-model="formData.fillFormDate"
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
                            label="企业当事人签字" 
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
                            label="行业类型" 
                            prop="industryType"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.industryType"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="测点名称" 
                            prop="measurePointLocation"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.measurePointLocation"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="属性" 
                            prop="attribute"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.attribute"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <p class="centerTitle">生产设备情况</p>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="名称与型号" 
                            prop="productionEquipmentModel"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.equipmentModel"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="设备编号" 
                            prop="productionEquipmentNumber"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.equipmentNumber"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="额定生产量/蒸发量" 
                            prop="productionVolume"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.productionVolume" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>(t/h)</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <p class="centerTitle">净化设备</p>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="名称与型号" 
                            prop="purificationEquipmentNumber"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.purificationEquipmentNumber"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <p class="centerTitle">排气筒情况</p>
                    </el-col>
                    <el-col :span="12" class="baseFormCol">
                        <el-form-item 
                            label="高度" 
                            prop="exhaustPipeHeight"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.exhaustPipeHeight" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>m</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12" class="baseFormCol">
                        <el-form-item 
                            label="出口管径" 
                            prop="exhaustPipeDiameter"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.exhaustPipeDiameter" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>m</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <p class="centerTitle">燃烧情况</p>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="基准氧含量判定条件" 
                            prop="judgmentConditions"
                            label-width="160px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.judgmentConditions">
                                <el-checkbox label="煤" value="煤" />
                                <el-checkbox label="重油" value="重油" />
                                <el-checkbox label="燃气" value="燃气" />
                                <el-checkbox label="焦炭" value="焦炭" />
                                <el-checkbox label="生活垃圾" value="生活垃圾" />
                                <el-checkbox label="其他" value="其他" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="燃烧方法" 
                            prop="combustionMethod"
                            label-width="160px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.combustionMethod">
                                <el-checkbox label="链条炉排" value="链条炉排" />
                                <el-checkbox label="往复炉排" value="往复炉排" />
                                <el-checkbox label="连续反烧" value="连续反烧" />
                                <el-checkbox label="喷燃" value="喷燃" />
                                <el-checkbox label="一次反烧" value="一次反烧" />
                                <el-checkbox label="手工加煤" value="手工加煤" />
                                <el-checkbox label="其他" value="其他" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="基准氧含量（%）" 
                            prop="oxygenQuantity"
                            label-width="160px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                type="textarea"
                                :rows="3"
                                v-model="formData.oxygenQuantity"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="备注" 
                            prop="remark"
                            label-width="160px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                type="textarea"
                                :rows="3"
                                v-model="formData.remark"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>
        <div class="TableFormRender" v-if="!activeTemplate.global && formJson && tableListData.length > 0">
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
import SignaturePad from '@/components/SignaturePad/index.vue';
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
});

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
    if (Array.isArray(itemFields) && itemFields.length > 0) {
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
export default { name: "TLJCJJ022001" };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
