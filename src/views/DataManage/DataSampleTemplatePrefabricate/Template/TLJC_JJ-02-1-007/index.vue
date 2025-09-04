<template>
    <!-- TLJC JJ-02-1-007地下水监测井采样洗井-样品采集记录表 -->
    <div class="TLJCJJ021007">
        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="100px"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="地块名称" 
                            prop="plotName"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.plotName"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="监测井编号" 
                            prop="monitoringWellNumber"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.monitoringWellNumber"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="洗井日期" 
                            prop="wellFlushingDate"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-date-picker
                                v-model="formData.wellFlushingDate"
                                type="datetime"
                                class="!w-350px"
                                placeholder="请选择时间"
                                format="YYYY-MM-DD HH:mm:ss"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="天气情况" 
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
                            label="监测井类型" 
                            prop="wellFlushingType"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.wellFlushingType">
                                <el-checkbox label="临时监测井" value="临时监测井" />
                                <el-checkbox label="长期监测井" value="长期监测井" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="监测井井盖是否完整" 
                            prop="wellFlushingIntact"
                            label-width="140px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.wellFlushingIntact">
                                <el-checkbox label="是" value="是" />
                                <el-checkbox label="否" value="否" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="48小时内是否强降雨" 
                            prop="heavyRainfall"
                            label-width="150px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.heavyRainfall">
                                <el-checkbox label="是" value="是" />
                                <el-checkbox label="否" value="否" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="相邻地面是否积水" 
                            prop="waterlogging"
                            label-width="130px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.waterlogging">
                                <el-checkbox label="是" value="是" />
                                <el-checkbox label="否" value="否" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="洗井设备" 
                            prop="wellWashingEquipment"
                            label-width="70px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.wellWashingEquipment">
                                <el-checkbox label="一次性贝勒管" value="一次性贝勒管" />
                                <el-checkbox label="气囊泵" value="气囊泵" />
                                <el-checkbox label="低流量潜水泵" value="低流量潜水泵" />
                                <el-checkbox label="其他" value="其他" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="水位面至井口高度" 
                            prop="wellheadHeight"
                            label-width="130px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.wellheadHeight" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>m</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="水位面至地面高度" 
                            prop="groundHeight"
                            label-width="130px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.groundHeight" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>m</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="井水深度" 
                            prop="wellWaterDepth"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.wellWaterDepth" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>m</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="井口PID读数" 
                            prop="wellPIDPPM"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.wellPIDPPM" 
                                controls-position="right" 
                                clearable
                                class="!w-400px"
                            >
                                <template #suffix>
                                    <span>ppm</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="井水体积" 
                            prop="wellWaterVolume"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input-number 
                                v-model="formData.wellWaterVolume" 
                                controls-position="right" 
                                clearable
                            >
                                <template #suffix>
                                    <span>L</span>
                                </template>
                            </el-input-number>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <span class="default-desc">参考：螺旋约 8.8L/1m 水柱；DT32 直推约 3.5L/1m 水柱；XY 约 5L/1m 水柱</span>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="是否发现非水相液体" 
                            prop="nonAqueousLiquid"
                            label-width="140px"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.nonAqueousLiquid">
                                <el-checkbox label="是" value="是" />
                                <el-checkbox label="否" value="否" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>

                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="其他异常情况" 
                            prop="otherAbnormal"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.otherAbnormal">
                                <el-checkbox label="是" value="是" />
                                <el-checkbox label="否" value="否" />
                            </el-checkbox-group>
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

        <div class="BaseFormRender">
            <el-form
                ref="formRef"
                :model="formData"
                label-width="70px"
                label-position="right"
            >
                <el-row :gutter="24" class="baseFormRow">
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="是否达到采样条件" 
                            prop="samplingConditions"
                            label-width="140"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.samplingConditions">
                                <el-checkbox label="各项参数测试稳定，满足取样条件" value="各项参数测试稳定，满足取样条件" />
                                <el-checkbox label="不满足" value="不满足" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样时间" 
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
                            label="采样深度" 
                            prop="samplingDepth"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-input 
                                v-model="formData.samplingDepth"
                                placeholder="请输入"
                                clearable
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="8" class="baseFormCol">
                        <el-form-item 
                            label="采样类型" 
                            prop="samplingType"
                            :rules="[{ required: false, message: '必填项不能为空', trigger: ['blur', 'change'] }]"
                        >
                            <el-checkbox-group v-model="formData.samplingType">
                                <el-checkbox label="重金属" value="重金属" />
                                <el-checkbox label="VOCs" value="VOCs" />
                                <el-checkbox label="SVOCs" value="SVOCs" />
                                <el-checkbox label="总石油烃" value="总石油烃" />
                                <el-checkbox label="其他" value="其他" />
                            </el-checkbox-group>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24" class="baseFormCol">
                        <el-form-item 
                            label="备注" 
                            prop="remark"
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
    </div>
</template>
<script lang="ts" setup>
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import { TableFormRender } from '@/components/FormRender/index';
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
        // const { nextFormData, nextFormConfigList } = parseBaseFormJson(formJson, props.value);
        // formData.value = nextFormData;
        // formConfigList.value = nextFormConfigList;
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
export default { name: "TLJCJJ021007" };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
