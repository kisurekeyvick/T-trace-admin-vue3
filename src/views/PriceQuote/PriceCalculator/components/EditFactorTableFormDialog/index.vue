<template>
    <Dialog 
        v-model="dialogVisible" 
        :title="title" 
        width="1100"
        @close="cancel()"
    >
        <div class="messageAlert">
            <el-alert title="先勾选列表项，再预选属性进行批量修改。" type="warning" :closable="false" />
        </div>
        <div class="tableBox">
            <div class="tableBox-left">
                <el-form
                    ref="formRef"
                    :model="formData"
                    :rules="formRules"
                    :label-position="'top'"
                    :label-width="80"
                    :disabled="multipleSelection.length === 0"
                >
                    <el-form-item label="预选修改属性:" prop="attrs">
                        <el-select 
                            v-model="formData.attrs" 
                            clearable class="!w-240px" placeholder="请选择"
                            multiple
                        >
                            <el-option
                                v-for="dict in attrsOptions"
                                :key="dict.value"
                                :label="dict.label"
                                :value="dict.value"
                            />
                        </el-select>
                    </el-form-item>
                    <template v-if="formData.attrs.includes('frequency')">
                        <el-form-item label="频次:" prop="frequency">
                            <el-input-number
                                v-model="formData.frequency"
                                :min="1"
                                controls-position="right"
                                class="!w-240px"
                            />
                        </el-form-item>
                    </template>
                    
                    <template v-if="formData.attrs.includes('points')">
                        <el-form-item label="点位:" prop="points">
                            <el-input-number
                                v-model="formData.points"
                                :min="1"
                                controls-position="right"
                                class="!w-240px"
                            />
                        </el-form-item>
                    </template>
                    
                    <template v-if="formData.attrs.includes('period')">
                        <el-form-item label="周期:" prop="period">
                            <el-input-number
                                v-model="formData.period"
                                :min="1"
                                controls-position="right"
                                class="!w-240px"
                            />
                        </el-form-item>
                    </template>
                </el-form>
            </div>

            <div class="tableBox-right">
                <el-table 
                    :data="list"
                    :stripe="true"
                    max-height="600"
                    @selection-change="handleSelectionChange"
                    ref="multipleTableRef"
                >
                    <el-table-column align="left" fixed type="selection" width="55" />
                    <el-table-column label="点位" width="100" prop="pointName" />
                    <el-table-column label="检测因子" show-overflow-tooltip prop="productName" />
                    <el-table-column label="频次" width="100" prop="frequency">
                        <template #default="scope">
                            <p class="tableItemContent">
                                <span>{{ scope.row.frequency }}</span>

                                <template v-if="includeTableItem(scope.row) && formData.frequency > 0">
                                    <el-icon><Right /></el-icon>
                                    <el-tag>{{ formData.frequency }}</el-tag>
                                </template>
                            </p>
                        </template>
                    </el-table-column>
                    <el-table-column label="点位" width="100" prop="points">
                        <template #default="scope">
                            <p class="tableItemContent">
                                <span>{{ scope.row.points }}</span>

                                <template v-if="includeTableItem(scope.row) && formData.points > 0">
                                    <el-icon><Right /></el-icon>
                                    <el-tag>{{ formData.points }}</el-tag>
                                </template>
                            </p>
                        </template>
                    </el-table-column>
                    <el-table-column label="周期" width="100" prop="period">
                        <template #default="scope">
                            <p class="tableItemContent">
                                <span>{{ scope.row.period }}</span>

                                <template v-if="includeTableItem(scope.row) && formData.period > 0">
                                    <el-icon><Right /></el-icon>
                                    <el-tag>{{ formData.period }}</el-tag>
                                </template>
                            </p>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </div>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <el-button type="primary" 
                    :disabled="multipleSelection.length === 0" @click="handleComplete()">完成编辑</el-button>
            </div>
        </template>
    </Dialog>
</template>
<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import { generateUUID } from '@/utils'
import { Right } from '@element-plus/icons-vue'

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  title: string
  tableListData: any[]
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}
const includeTableItem = (record: any) => {
    const uuidList = multipleSelection.value.map(i => i['_UUID']);
    return uuidList.includes(record['_UUID']);
}

/** 表单数据 */
const dialogVisible = ref<boolean>(true);
const list = ref<any[]>([]);

/** 基础表单配置 */
const attrsOptions = ref<any[]>([
    { label: '频次', value: 'frequency', },
    { label: '点位', value: 'points', },
    { label: '周期', value: 'period', },
])
const formRef = ref<FormInstance>();
const formData = reactive<{
    attrs: string[]
    frequency: number
    points: number
    period: number
}>({
    attrs: [],
    frequency: -1,
    points: -1,
    period: -1
});
// 表单校验规则
const formRules = reactive<FormRules>({
    attrs: [{ required: true, message: '请选择修改的属性', trigger: 'change' }],
    frequency: [{ required: true, message: '请输入频次', trigger: 'change' }],
    points: [{ required: true, message: '请输入点位', trigger: 'change' }],
    period: [{ required: true, message: '请输入周期', trigger: 'change' }],
})

watch(() => props.tableListData, (tableListData: any) => {
  if (Array.isArray(tableListData)) {
    list.value = cloneDeep(tableListData).map(item => {
        const { list, pointName, key, pointId } = item;
        const nextList = list.map((listItem, index) => ({
            ...listItem,
            index,
            pointName, pointId, 
            _parentKey: key,
            _UUID: generateUUID()
        }));
        return nextList
    }).reduce((pre, cur) => {
        pre.push(...cur)
        return pre;
    }, []);

    console.log('list', list.value)
  }
}, { immediate: true });

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = () => {
    formRef.value?.validate((valid) => {
        if (!valid) {
            return;
        }
        
        const { attrs } = formData;
        const updateAttrs = {};
        if (attrs.includes('frequency')) {
            Object.assign(updateAttrs, { frequency: formData.frequency });
        }
        if (attrs.includes('points')) {
            Object.assign(updateAttrs, { points: formData.points });
        }
        if (attrs.includes('period')) {
            Object.assign(updateAttrs, { period: formData.period });
        }

        const nextList = cloneDeep(props.tableListData);
        const keyList = multipleSelection.value.map(item => `${item['_parentKey']}-${item.key}`);
        nextList.forEach(item => {
            const { key, list } = item;
            if (Array.isArray(list)) {
                list.forEach(listItem => {
                    const uniqueKey = `${key}-${listItem.key}`;
                    if (keyList.includes(uniqueKey)) {
                        Object.assign(listItem, { ...updateAttrs });
                    }
                });
            }
        });
        emit('complete', nextList);
    });
}
</script>
<script lang="ts">
export default { name: 'EditFactorTableFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>