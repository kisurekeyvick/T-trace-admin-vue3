<template>
    <ContentWrap>
        <el-form
            ref="queryFormRef"
            :inline="true"
            :model="queryParams"
            class="-mb-15px"
            label-width="80px"
        >
            <el-form-item label="模版名称" prop="name">
                <el-input
                    v-model="queryParams.name"
                    class="!w-240px"
                    clearable
                    placeholder="请输入"
                />
            </el-form-item>

            <el-form-item label="模版类型" prop="sampleTypeId">
                <el-tree-select
                    v-model="queryParams.sampleTypeId"
                    :data="sampleTypeOptions"
                    check-strictly
                    clearable
                    filterable
                    :render-after-expand="false"
                    class="!w-240px" 
                />
            </el-form-item>

            <el-form-item>
                <el-button type="primary" @click="handleQuery">
                    <Icon class="mr-5px" icon="ep:search" />
                    搜索
                </el-button>
                <el-button @click="resetQuery">
                    <Icon class="mr-5px" icon="ep:refresh" />
                    重置
                </el-button>
                <el-button 
                    type="primary"
                    plain
                    @click="handleSampleAction('add')">
                    <Icon class="mr-5px" icon="ep:plus" />
                    新增
                </el-button>
            </el-form-item>
        </el-form>
    </ContentWrap>

    <!-- 列表 -->
    <ContentWrap>
        <el-table 
            v-loading="loading"
            :data="list"
            :width="1400"
            stripe
        >
            <el-table-column align="left" fixed min-width="350" show-overflow-tooltip label="模版名称" prop="name" />
            <el-table-column align="left" min-width="150" show-overflow-tooltip label="模版类型" prop="sampleTypeName" />
            <el-table-column align="left" min-width="200" show-overflow-tooltip label="备注" prop="remark" />
            <el-table-column align="left" min-width="100" show-overflow-tooltip label="是否全局" prop="globalName">
                <template #default="scope">
                    <el-tag :type="scope.row.globalTag">{{ scope.row.globalName }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column
                label="创建时间"
                align="center"
                prop="createTime"
                :formatter="dateFormatter"
                width="180px"
            />
            <el-table-column 
                fixed="right" 
                label="操作" 
                align="center" 
                prop="type"
                width="100"
            >
                <template #default="scope">
                    <el-button 
                        link type="primary" size="small" 
                        @click="handleSampleAction('edit', scope.row)"
                    >
                        编辑
                    </el-button>
                    <el-button 
                        link type="danger" size="small" 
                        @click="handleSampleAction('delete', scope.row)"
                        v-hasRole="['super_admin']"
                    >
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页 -->
        <Pagination
            v-model:limit="queryParams.pageSize"
            v-model:page="queryParams.pageNo"
            :total="total"
            @pagination="getList"
        />
    </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/dataSampleTemplate/index';
import { dateFormatter } from '@/utils/formatTime';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { getGlobalMap } from './config';
import type { IListItem, IOptions } from './config';

const message = useMessage();
const router = useRouter();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypeId: '',
  createTime: undefined,
})
const queryFormRef = ref() // 搜索的表单

/** 样品种类 */
const sampleTypeOptions = ref<IOptions>([]);
const flatSampleTypeOptions = ref<IOptions>([]);

/** 
 * 查询列表
 */
const getList = async () => {
    loading.value = true
    try {
        const payload = {
        ...queryParams
        };
        const { list: dataList, total: totalValue } = await apis.getSampleTemplateList(payload);

        list.value = dataList.map(item => {
            const { global } = item;
            const gbInfo = getGlobalMap(global);
            return {
                ...item,
                globalName: gbInfo.label,
                globalTag: gbInfo.tagType
            };
        });
        total.value = totalValue;
    } finally {
        loading.value = false
    }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除当前模版?`, '提示');
    apis.deleteSampleTemplate(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 采样模版操作
 */
const handleSampleAction = (action: 'add' | 'edit' | 'delete', record: any) => {
    if (action === 'add') {
        /** 新增 */
        router.push(`/data/dataSampleTemplateFormPage?action=add`);
    } else if (action === 'edit') {
        /** 编辑 */
        router.push(`/data/dataSampleTemplateFormPage?action=edit&formId=${record.id}`);
    } else if (action === 'delete') {
        /** 删除 */
        handleDelete(record);
    }
}

/**
 * @function
 * @desc 加载词典数据
 */
 const loadDictData = () => {
  const sampleTypePayload = {
    pageNo: 1,
    pageSize: -1
  };

  return new Promise((resolve) => {
    Promise.all([
      SampleTypeApis.getSampleTypeList(sampleTypePayload),
    ]).then(res => {
      const [sampleTypeRes] = res;
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list);
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list);

      resolve('');
    });
  });
}

/** 初始化 **/
onMounted(() => {
    loadDictData();
    getList();
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>