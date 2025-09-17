<template>
    <Dialog 
        v-model="dialogVisible" 
        :title="title" 
        width="1100"
        @close="cancel()"
    >
        <el-tabs v-model="activeTab" type="card">
            <el-tab-pane label="基础信息" name="baseDetail">
                <el-form
                    ref="formRef"
                    :model="formData"
                    :rules="formRule"
                    label-position="top"
                    v-loading="formProps.loading"
                    :label-width="80"
                >
                    <el-row :gutter="24">
                        <el-col :span="12">
                            <el-form-item label="套餐名称:" prop="name">
                                <el-input 
                                v-model="formData.name"
                                placeholder="请输入套餐名称"
                                clearable
                                class="!w-350px" 
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="12">
                            <el-form-item label="分类:" prop="sampleTypeId">
                                <el-tree-select
                                    v-model="formData.sampleTypeId"
                                    :data="sampleTypeOptions"
                                    check-strictly
                                    clearable
                                    filterable
                                    :render-after-expand="false"
                                    style="width: 350px"
                                />
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="关联方法因子:" required>
                                <div 
                                    class="releateFactorMethodList"
                                    :class="[choosedProductList.length === 0 ? 'noData' : '']"
                                >
                                    <template v-if="choosedProductList.length > 0">
                                        <el-button 
                                            class="addFactorBtn" 
                                            type="primary" @click="factorAction('add')">新增关联方法因子</el-button>

                                        <el-table 
                                            :data="choosedProductList"
                                            border
                                        >
                                            <el-table-column align="left" min-width="550" show-overflow-tooltip label="套餐名称" prop="name" />
                                            <el-table-column align="left" min-width="200" label="关联方法因子" show-overflow-tooltip prop="detectionName">
                                                <template #default="scope">
                                                    <el-tag class="elTag" type="primary" v-if="scope.row.productName">{{ scope.row.productName }}</el-tag>
                                                </template>
                                            </el-table-column>
                                            <el-table-column align="left" min-width="100" label="价格(元)" prop="price" />
                                            <el-table-column 
                                                fixed="right" 
                                                label="操作" 
                                                align="left" 
                                                prop="type"
                                                width="70px"
                                            >
                                                <template #default="scope">
                                                    <el-button link type="danger" size="small" @click="factorAction('delete', scope.row)">
                                                        删除
                                                    </el-button>
                                                </template>
                                            </el-table-column>
                                        </el-table>
                                    </template>
                                    <template v-else>
                                        <el-empty image-size="80">
                                            <template #description>
                                                暂无数据，点击<span class="link" @click="factorAction('add')">前往选择方法因子</span>。
                                            </template>
                                        </el-empty>
                                    </template>
                                </div>
                            </el-form-item>
                        </el-col>
                        <el-col :span="24">
                            <el-form-item label="备注:" prop="description">
                                <el-input 
                                :rows="5"
                                type="textarea"
                                v-model="formData.description"
                                placeholder="请输入备注"
                                clearable
                                />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </el-form>
            </el-tab-pane>
            <el-tab-pane label="从方法因子库中选择" name="factorMethodLib">
                <template v-if="activeTab === 'factorMethodLib'">
                    <ChooseFactorMethodList 
                        :choosedFactor="[]"
                        :disableIdList="disableIdList"
                        :multiple="true"
                        :range="{ min: 1, max: 1000 }"
                        ref="ChooseFactorMethodListRef"
                    />
                </template>
            </el-tab-pane>
        </el-tabs>
        
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="cancel()">取消</el-button>
                <template v-if="activeTab === 'baseDetail'">
                    <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
                </template>
                <template v-else-if="activeTab === 'factorMethodLib'">
                    <el-button type="primary" @click="factorAction('complete')">完成选择</el-button>
                </template>
            </div>
        </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/dataFactorMethodPackage/index';
import { generateUUID } from '@/utils';
import type { FormInstance, FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import ChooseFactorMethodList from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodList/index.vue';
import { getInitFormData } from './config';
import type { IFormData } from './config';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  record: any
  action: 'add' | 'edit'
  title: string
  sampleTypeOptions: any[]
}>();

const dialogVisible = ref(true);

/**
 * @desc 从DB库中选择
 */
const ChooseFactorMethodListRef = ref<any>(null);
/** 当前的Tab */
const activeTab = ref('baseDetail');
/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
    name: [{  required: true, message: '请输入名称', trigger: 'blur' }],
    sampleTypeId: [{  required: true, message: '请选择', trigger: 'blur' }],
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});
const choosedProductList = ref<any[]>([]);

const disableIdList = computed(() => {
    return choosedProductList.value.map(i => i.id);
});

/**
 * @function
 * @desc 加载详情
 */
const loadDetail = () => {
  if (props.action === 'add') {
    return;
  }

  const { id } = props.record;
  apis.getProductPackageDetail({ id }).then(res => {
    if (res) {
      //@ts-ignore
      formData.value = {
        
      };
    }
  });
}

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
    emit('close');
}

/**
 * @function
 * @desc 完成选择
 */
const factorAction = (action: 'complete' | 'delete' | 'add', record: any) => {
    if (action === 'complete') {
        const data = ChooseFactorMethodListRef.value.onSubmit();
        choosedProductList.value.unshift(...data);
        activeTab.value = 'baseDetail';
    } else if (action === 'delete') {
        const index = choosedProductList.value.findIndex(i => i.id === record.id);
        if (index > -1) {
            choosedProductList.value.splice(index, 1);
        }
    } else if (action === 'add') {

        activeTab.value = 'factorMethodLib';
    }
}

/**
 * @function
 * @desc 表单提交
 */
const submit = () => {
    formRef.value?.validate((valid) => {
        if (!valid) {
            return;
        }

        formProps.value.loading = true;
        const payload = {
            ...formData.value
        };
        const useApiFunc = props.action === 'edit' ? apis.updateProductPackage({
            id: props.record?.id,
            ...payload,
        }) : apis.createProductPackage({
            ...payload,
        });
        
        useApiFunc.then(res => {
            if (res) {
                message.success('保存成功');
                emit('complete');
            }
        }).finally(() => {
            formProps.value.loading = false;
        });
    });
}

onMounted(() => {
  loadDetail();
})
</script>
<script lang="ts">
export default { name: 'FactorMethodPackageFormDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>