<template>
    <div class="SampleForm">
        <div class="templateList">
            <template v-for="templateItem in templateList" :key="templateItem.id">
                <el-tag 
                    class="templateList-item"
                    :type="activeTemplate.id === templateItem.id ? 'primary' : 'info'"
                    @click="handleSelectTemp(templateItem, { shouldAsk: true })"
                >
                    {{ templateItem.name }}
                </el-tag>
            </template>
        </div>
        <div class="templateContent">
            <template v-if="activeTemplate">
                <TemplateRender 
                    :value="formData"
                    :componentPath="activeTemplate.componentPath"
                    :formJson="activeTemplate.schemaMeta"
                    :canRelease="true"
                    @change="handleFormChange"
                />
            </template>
        </div>
    </div>
</template>
<script lang="ts" setup>
import TemplateRender from '@/views/DataManage/DataSampleTemplatePrefabricate/TemplateRender/index.vue';
import type { ITemplateItem, ITemplateDataItem } from '@/views/Sample/SampleOrderSummaryFormPage/config';
import type { IValue } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';
import { ElMessage, ElMessageBox } from 'element-plus';
import { cloneDeep } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
    templateData: ITemplateDataItem[]
}>();

/** 处于选中的模版 */
const templateList = ref<ITemplateItem[]>([]);
const activeTemplate = ref<ITemplateItem | null>(null);

/** 表单数据 */
const formData = ref<IValue>({
    /** 头部表单数据 */
    common: {},
    /** table表单数据 */
    items: []
});
const formDataList = ref<Array<IValue & {
    templateMetaInfo: ITemplateItem
}>>([]);


/**
 * @function
 * @desc TODO：保存表单数据
 */
const saveFormData = () => {
    return new Promise((resolve) => {
        resolve('TODO');
    })
}

/**
 * @function
 * @desc 切换模版之前，需要询问
 */
const beforeSelectTempAsk = async (nextTemplateItem: ITemplateItem) => {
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
 * @desc 选择模版
 */
const handleSelectTemp = async (templateItem: ITemplateItem, {
    shouldAsk
}: {
    shouldAsk: boolean
}) => {
    if (shouldAsk) {
        await beforeSelectTempAsk(templateItem);
    }
    
    activeTemplate.value = templateItem;
    const tempId = templateItem.id;
    const target = formDataList.value.find(i => i.templateMetaInfo.id === tempId);
    if (target) {
        formData.value = {
            common: target.common,
            items: target.items
        };
    }
}

watch(() => props.templateData, (templateData: ITemplateDataItem[]) => {
    if (templateData.length > 0) {
        const tempList = templateData.map(i => i.templateMetaInfo);
        templateList.value = tempList;
        formDataList.value = cloneDeep(templateData);
        handleSelectTemp(tempList[0], { shouldAsk: false });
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