<template>
    <div class="SampleForm" v-loading="loading">
        <div class="templateTop">
            <div class="templateList">
                <template v-for="templateItem in templateList" :key="templateItem.id">
                    <el-tag 
                        class="templateList-item"
                        :type="activeTemplate?.id === templateItem.id ? 'primary' : 'info'"
                        @click="handleSelectTemp(templateItem, { shouldAsk: true })"
                    >
                        {{ templateItem.templateName }}
                    </el-tag>
                </template>
            </div>
            <div class="templateOperation">
                <el-tag class="elTagOperation" size="small" type="primary" @click="handleTempAction('signTemp')">签名</el-tag>
                <el-tag class="elTagOperation" size="small" type="success" @click="handleTempAction('saveTemp')">保存</el-tag>
                <el-tag class="elTagOperation" size="small" type="danger" @click="handleTempAction('deleteTemp')">删除</el-tag>
            </div>
        </div>
        <div class="templateContent">
            <template v-if="activeTemplate && activeTemplate.componentPath">
                <TemplateRender
                    :key="activeTemplate.id"
                    :value="formData"
                    :activeTemplate="activeTemplate"
                    :canRelease="true"
                    ref="TemplateRenderRef"
                    @change="handleFormChange"
                    @release="handleTempAction('deleteTableItem', $event)"
                />
            </template>
        </div>
    </div>
</template>
<script lang="ts" setup>
import * as apis from '@/api/sample/order/index';
import TemplateRender from '@/views/DataManage/DataSampleTemplatePrefabricate/TemplateRender/index.vue';
import type { ITemplateDataItem } from '@/views/Sample/SampleOrderSummaryFormPage/config';
import type { IValue } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';
import { ElMessage, ElMessageBox } from 'element-plus';
import { cloneDeep, pick } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
    templateList: ITemplateDataItem[]
}>();

/** 处于选中的模版 */
const activeTemplate = ref<ITemplateDataItem | null>(null);

const TemplateRenderRef = ref();

/** 表单数据 */
const loading = ref(false);
const formData = ref<IValue>({
    /** 头部表单数据 */
    common: {},
    /** table表单数据 */
    items: []
});

/**
 * @function
 * @desc 保存表单数据
 */
const saveFormData = () => {
    return new Promise( async (resolve) => {
        const result = await TemplateRenderRef.value.onGetFormData();
        const payload = {
            ...pick(activeTemplate.value, ['id', 'templateId', 'templateName', 'samplingOrderId']),
            samplingOrderData: result['common'],
            samplingData: result['items'] || []
        };
        apis.updateSampleTemplateData(payload).then(res => {
            if (res) {
                resolve('');
            }
        });
    })
}

/**
 * @function
 * @desc 切换模版之前，需要询问
 */
const beforeSelectTempAsk = async (nextTemplateItem: ITemplateDataItem) => {
    return new Promise((resolve, reject) => {
        if (activeTemplate.value?.id === nextTemplateItem.id) {
            reject('');
            return;
        }

        ElMessageBox.confirm(`是否需要保存当前模版数据?`, '提示', {
            cancelButtonText: '不保存',
            confirmButtonText: '保存',
            type: 'warning',
        }).then(async () => {
            /** 先保存，再切换 */
            await saveFormData();
            message.success('保存成功');
            resolve('');
        }).catch(() => {
            /** 直接切换 */
            resolve('');
        })
    })
}

/**
 * @function
 * @desc 处理模版操作
 */
const handleTempAction = async (
    action: 'signTemp' | 'saveTemp' | 'deleteTemp' | 'deleteTableItem', 
    record: any
) => {
    if (action === 'saveTemp') {
        /** 保存模版 */
    } else if (action === 'deleteTemp') {
        /** 删除当前的采样模版 */
        await message.confirm(`是否确认删除当前模版?`, '提示');
        message.success('删除成功');
    } else if (action === 'signTemp') {
        /** 签名 */
    } else if (action === 'deleteTableItem') {
        /** 删除当前采样模版下的列表项 */
        await message.confirm(`是否确认删除当前列表项?`, '提示');
        message.success('删除成功');
    }
}

/**
 * @function
 * @desc 加载模版详情
 */
const loadTempDetail = (templateItem: ITemplateDataItem) => {
    if (!templateItem.id) {
        return;
    }
    
    loading.value = true;
    apis.getSampleTemplateData({
        id: templateItem.id
    }).then((res: any) => {
        if (res) {
            const { samplingData, samplingOrderData, templateMetaInfo } = res;
            formData.value = {
                common: samplingOrderData || {},
                items: samplingData || []
            };
            activeTemplate.value = {
                ...activeTemplate.value!,
                ...pick(templateMetaInfo, [
                    'componentPath', 'schemaMeta', 'global'
                ])
            };
        }
    }).finally(() => {
        loading.value = false;
    });
}

/**
 * @function
 * @desc 选择模版
 */
const handleSelectTemp = async (templateItem: ITemplateDataItem, {
    shouldAsk
}: {
    shouldAsk: boolean
}) => {
    if (shouldAsk) {
        await beforeSelectTempAsk(templateItem);
    }
    activeTemplate.value = { ...templateItem };
    loadTempDetail(templateItem);
}

watch(() => props.templateList, (templateList: ITemplateDataItem[]) => {
    if (templateList.length > 0) {
        const [ firstTemp ] = templateList;
        handleSelectTemp(firstTemp, { shouldAsk: false });
    }
}, { immediate: true });


/**
 * @function
 * @desc 表单发生变化
 */
const handleFormChange = (event: any) => {
    debugger
}

</script>
<script lang="ts">
export default { name: 'SampleForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>