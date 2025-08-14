<template>
    <el-drawer 
        v-model="dialogVisible" 
        :title="title" 
        width="600"
        @close="cancel()"
    >
        111

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" @click="submit()">提交</el-button>
            </div>
        </template>
    </el-drawer>
</template>
<script lang="ts" setup>

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
title: string
}>();

const dialogVisible = ref<boolean>(true);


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