<template>
    <div class="SampleForm" v-loading="loading">
        <div class="templateTop">
            <div class="templateList">
                <template v-for="templateItem in templateList" :key="templateItem.id">
                    <el-tag 
                        class="templateList-item"
                        :type="activeTemplate?.id === templateItem.id ? 'primary' : 'info'"
                        @click="handleSelectTemp(templateItem, { shouldAsk: activeTemplateChanged })"
                    >
                        <el-icon @click.stop="handleViewTemp(templateItem)"><Link /></el-icon>
                        {{ templateItem.templateName }}
                    </el-tag>
                </template>
            </div>
            <div class="templateOperation" v-if="templateList.length > 0">
                <el-tag class="elTagOperation" size="small" type="primary" @click="handleSignAction('show')">签名</el-tag>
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

        <template v-if="releaseDialogProps.show">
            <ReleaseDialog 
                title="释放备注"
                :params="releaseDialogProps.params"
                :action="releaseDialogProps.action"
                @close="handleReleaseAction('close')"
                @complete="handleReleaseAction('complete')"
            />
        </template>

        <template v-if="signSampleProps.show">
            <SignSample 
                title="签名"
                :params="signSampleProps.params"
                @close="handleSignAction('close')"
                @complete="handleSignAction('complete')"
            />
        </template>
    </div>
</template>
<script lang="ts" setup>
import { Link } from '@element-plus/icons-vue';
import * as apis from '@/api/sample/order/index';
import TemplateRender from '@/views/DataManage/DataSampleTemplatePrefabricate/TemplateRender/index.vue';
import type { ITemplateDataItem } from '@/views/Sample/SampleOrderSummaryFormPage/config';
import type { IValue } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';
import { ElMessage, ElMessageBox } from 'element-plus';
import { cloneDeep, pick } from 'lodash-es';
import ReleaseDialog from '../ReleaseDialog/index.vue';
import SignSample from '../SignSample/index.vue';

const message = useMessage();
const router = useRouter();

/** 传递的参数 */
const props = defineProps<{
    templateList: ITemplateDataItem[]
}>();

/** 处于选中的模版 */
const activeTemplate = ref<ITemplateDataItem | null>(null);
const activeTemplateChanged = ref<boolean>(false);

/** 采样模版实例 */
const TemplateRenderRef = ref();

/** 释放弹窗 */
const releaseDialogProps = ref<{
    show: boolean
    params: any
    action: string
}>({ show: false, params: {}, action: '' });

/** 签名弹窗 */
const signSampleProps = ref<{
    show: boolean
    params: any
}>({ show: false, params: {}, });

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
    record?: any
) => {
    if (action === 'saveTemp') {
        /** 保存模版 */
        await saveFormData();
        activeTemplateChanged.value = false;
        message.success('保存成功');
    } else if (action === 'deleteTemp') {
        /** 删除当前的采样模版 */
        handleReleaseAction('deleteTemp');
    } else if (action === 'deleteTableItem') {
        /** 删除当前采样模版下的列表项 */
        handleReleaseAction('deleteTableItem');
    }
}

/**
 * @function
 * @desc 签名操作
 */
const handleSignAction = (
    action: 'show' | 'close' | 'complete', 
) => {
    if (action === 'show') {
        signSampleProps.value = {
            show: true,
            params: { id: activeTemplate.value?.id }
        };
    } else if (action === 'close') {
        signSampleProps.value.show = false;
    } else if (action === 'complete') {
        signSampleProps.value.show = false;
    }
}

/**
 * @function
 * @desc 释放操作
 */
const handleReleaseAction = (
    action: 'deleteTemp' | 'deleteTableItem' | 'close' | 'complete', 
    record?: any
) => {
    if (action === 'deleteTemp') {
        releaseDialogProps.value = {
            show: true,
            params: { id: activeTemplate.value?.id },
            action,
        };
    } else if (action === 'deleteTableItem') {
        releaseDialogProps.value = {
            show: true,
            params: { id: record?.id },
            action,
        };
    } else if (action === 'close') {
        releaseDialogProps.value.show = false;
    } else if (action === 'complete') {
        releaseDialogProps.value.show = false;
        /** 重新加载采样模版详情 */
        loadTempDetail(activeTemplate.value!);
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

const handleViewTemp = (templateItem: ITemplateDataItem) => {
    /** 跳转到订单详情 */
    const path = router.resolve({ name: 'DataSampleTemplateFormPage', query: {
      action: 'view',
      formId: templateItem.id
    } }).href;

    window.open(path, '_blank');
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
        handleSelectTemp(firstTemp, { shouldAsk: activeTemplateChanged.value });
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