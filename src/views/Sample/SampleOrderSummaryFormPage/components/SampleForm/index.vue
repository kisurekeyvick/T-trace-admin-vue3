<template>
    <div class="SampleForm" v-loading="loading">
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
        <div class="templateContent">
            <template v-if="activeTemplate && activeTemplate.componentPath">
                <TemplateRender
                    :key="activeTemplate.id"
                    :value="formData"
                    :componentPath="activeTemplate.componentPath"
                    :schemaMeta="activeTemplate.schemaMeta"
                    :canRelease="true"
                    ref="TemplateRenderRef"
                    @change="handleFormChange"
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
 * @desc 加载模版详情
 */
const loadTempDetail = (templateItem: ITemplateDataItem) => {
    if (!templateItem.id) {
        return;
    }
    debugger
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
                    'componentPath', 'schemaMeta'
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

}

</script>
<script lang="ts">
export default { name: 'SampleForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>