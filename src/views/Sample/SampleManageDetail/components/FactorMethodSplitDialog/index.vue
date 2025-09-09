<template>
    <el-drawer 
        v-model="dialogVisible" 
        :title="title" 
        size="500"
        @close="cancel()"
    >
        <div class="FactorMethodSplitContainer">
            <div class="sampleTmp">
                {{ record.templateMetaName }}
            </div>

            <div class="factorMethodList">
                <template v-for="(item, index) in factorMethodList" :key="index">
                    <el-tag 
                        class="elTag"
                        @click="toggleSelectFactorMethod(item, index)"
                        effect="dark"
                        :type="activeIndexList.includes(index) ? 'primary' : 'info'"
                    >
                        <span>{{ item.product.detectionName }}</span>
                        <el-divider direction="vertical" />
                        <span>{{ item.detectionSampleCode }}</span>
                    </el-tag>
                </template>
            </div>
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
import type { ISampleTmpListItem, ISampleItem } from '@/views/Sample/SampleManageDetail/components/SampleManageOrderDetailDialog/config';
import { cloneDeep, pick } from 'lodash-es';
import { generateUUID } from '@/utils';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
    title: string
    record: ISampleTmpListItem
}>();

const dialogVisible = ref<boolean>(true);

const factorMethodList = ref<ISampleItem[]>([]);
const activeIndexList = ref<number[]>([]);

watch(() => props.record, (record: ISampleTmpListItem) => {
    if (record.sampleList) {
        factorMethodList.value = cloneDeep(record.sampleList);
    }
}, { immediate: true });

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
 * @desc toogle 选择拆分方法因子
 */
const toggleSelectFactorMethod = (factorMethodItem: ISampleItem, index: number) => {
    const exitIndex = activeIndexList.value.findIndex(i => i === index);
    if (exitIndex > -1) {
        activeIndexList.value.splice(exitIndex, 1);
    } else {
        activeIndexList.value.unshift(index);
    }
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
    const activeLength = activeIndexList.value.length;
    if (
        activeLength === 0 ||
        activeLength === factorMethodList.value.length
    ) {
        cancel();
    } else {
        const checkedFactorMethodList = factorMethodList.value.filter((item, i) => activeIndexList.value.includes(i));
        const unCheckedFactorMethodList = factorMethodList.value.filter((item, i) => !activeIndexList.value.includes(i));
        const selectItem = {
            ...pick(props.record, [
                'templateMetaId', 'templateMetaName'
            ]),
            sampleList: checkedFactorMethodList,
            uuid: generateUUID()
        };

        const unSelectItem = {
            ...pick(props.record, [
                'templateMetaId', 'templateMetaName', 'uuid',
            ]),
            sampleList: unCheckedFactorMethodList
        };

        emit('complete', {
            selectItem, unSelectItem
        });
    }
}
  
</script>
<script lang="ts">
export default { name: 'FactorMethodSplitDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>