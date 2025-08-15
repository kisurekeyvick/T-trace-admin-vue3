<template>
    <el-drawer 
        v-model="dialogVisible" 
        :title="title" 
        width="600"
        @close="cancel()"
    >
        <div class="sampleTempList">
            <template v-for="(tempItem, index) in sampleTempList" :key="index">
                <el-tag 
                    class="elTag"
                    @click="toggleSelectTempItem(tempItem)"
                    effect="dark"
                    :type="isTempItemSelect(tempItem) ? 'primary' : 'info'"
                >
                    <span>{{ tempItem.name }}</span>
                </el-tag>
            </template>
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" @click="submit()">提交</el-button>
            </div>
        </template>
    </el-drawer>
</template>
<script lang="ts" setup>
import * as MallApis from '@/api/quotedPrice/mallList/index';
import type { ISampleTmpListItem, ISampleItem } from '@/views/Sample/SampleManageDetail/components/SampleManageOrderDetailDialog/config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
    title: string
    record: ISampleTmpListItem
}>();

const dialogVisible = ref<boolean>(true);

/** 选中的样品模版 */
const selectedSampleTempItem = ref<any>({});
const sampleTempList = ref<any[]>([]);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 判断是否选中模版
 */
const isTempItemSelect = (tempItem: any) => {
    return selectedSampleTempItem?.value?.id === tempItem.id;
}

/**
 * @function
 * @desc 选中/非选中 样品模版 
 */
const toggleSelectTempItem = (tempItem: any) => {
    if (tempItem.id === selectedSampleTempItem?.value?.id) {
        selectedSampleTempItem.value = {};
    } else {
        selectedSampleTempItem.value = tempItem;
    }
}

/**
 * @function
 * @desc 根据因子查询对应模板
 */
const loadSampleTempateByFactorIDS = () => {
    // /product/list?detectionId=1
    const promiseList = props.record.sampleList.map(i => i.product.detectionId).map(detectionId => {
        return MallApis.getSampleTempateByFactorID(detectionId);
    });

    Promise.all(promiseList).then((res) => {
        debugger
    });
}

watch(() => props.record, () => {
    loadSampleTempateByFactorIDS();
}, { immediate: true });

/**
 * @function
 * @desc 提交
 */
const submit = () => {
    emit('complete', {});
}
</script>
<script lang="ts">
export default { name: 'FactorMethodAdjustDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>