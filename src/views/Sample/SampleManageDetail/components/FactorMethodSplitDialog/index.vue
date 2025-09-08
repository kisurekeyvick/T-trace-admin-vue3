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
                        @click="toggleSelectFactorMethod(item)"
                        effect="dark"
                        :type="isFactorMethodSelect(item) ? 'primary' : 'info'"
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
const checkedFactorMethodList = ref<ISampleItem[]>([]);

watch(() => props.record, (record: ISampleTmpListItem) => {
    if (record.sampleList) {
        factorMethodList.value = cloneDeep(record.sampleList);
        debugger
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
 * @desc 方法因子是否被选中
 */
const isFactorMethodSelect = (factorMethodItem: ISampleItem) => {
    const curProduct = factorMethodItem.product;
    return checkedFactorMethodList.value.some(i => {
        const { detectionId, productID } = i.product;
        debugger
        return curProduct.detectionId === detectionId && curProduct.productID === productID;
    });
}

/**
 * @function
 * @desc toogle 选择拆分方法因子
 */
const toggleSelectFactorMethod = (factorMethodItem: ISampleItem) => {
    const curProduct = factorMethodItem.product;
    const index = checkedFactorMethodList.value.findIndex(i => {
        const { detectionId, productID } = i.product;
        return curProduct.detectionId === detectionId && curProduct.productID === productID;
    });
    if (index > -1) {
        checkedFactorMethodList.value.splice(index, 1);
    } else {
        checkedFactorMethodList.value.unshift(factorMethodItem);
    }
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
    if (checkedFactorMethodList.value.length === 0) {
        cancel();
    } else {
        const selectItem = {
            ...pick(props.record, [
                'templateMetaId', 'templateMetaName'
            ]),
            sampleList: checkedFactorMethodList.value,
            uuid: generateUUID()
        };

        const selectKeyList = checkedFactorMethodList.value.map(i => `${i.product.productID}-${i.product.detectionId}`);
        const unSelectItem = {
            ...pick(props.record, [
                'templateMetaId', 'templateMetaName', 'uuid',
            ]),
            sampleList: factorMethodList.value.filter((i) => {
                const key = `${i.product.productID}-${i.product.detectionId}`;
                return !selectKeyList.includes(key);
            })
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