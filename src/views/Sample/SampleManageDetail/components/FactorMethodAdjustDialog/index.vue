<template>
    <el-drawer 
        v-model="dialogVisible" 
        :title="title" 
        width="600"
        @close="cancel()"
    >
        <div class="sampleTempList">
            <template v-for="(tempItem, index) in sampleTempListRef" :key="index">
                <el-tag 
                    class="elTag"
                    @click="toggleSelectTempItem(tempItem)"
                    :hit="isTempItemSelect(tempItem)"
                    :type="isTempItemSelect(tempItem) ? 'primary' : 'info'"
                >
                    <span>{{ tempItem.name }}</span>
                    <template v-if="tempItem.isAll">
                        (全局)
                    </template>
                </el-tag>
            </template>

            <template v-if="sampleTempListRef.length === 0">
                <el-empty 
                    description="暂无采样模版可选择"
                />
            </template>
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" @click="submit()" :disabled="!selectedSampleTempItem.id">提交</el-button>
            </div>
        </template>
    </el-drawer>
</template>
<script lang="ts" setup>
import type { ISampleTmpListItem } from '@/views/Sample/SampleManageDetail/components/SampleManageOrderDetailDialog/config';

/** 传递的参数 */
const props = defineProps<{
    title: string
    record: ISampleTmpListItem
    sampleTempList: any[]
}>();

const dialogVisible = ref<boolean>(true);

/** 选中的样品模版 */
const selectedSampleTempItem = ref<any>({});
const sampleTempListRef = ref<any[]>([]);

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

watch(
    () => props.sampleTempList,
    (val) => {
        sampleTempListRef.value = val || [];
        console.log('val========', val)
    },
    { immediate: true }
);

/**
 * @function
 * @desc 提交
 */
const submit = () => {
    emit('complete', selectedSampleTempItem.value);
}
</script>
<script lang="ts">
export default { name: 'FactorMethodAdjustDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>