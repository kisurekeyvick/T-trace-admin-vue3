<template>
    <ContentWrap>
        <!-- 搜索工作栏 -->
        <el-form
            ref="queryFormRef"
            :inline="true"
            :model="queryParams"
            class="-mb-15px"
            label-width="100px"
            @submit.prevent
        >
            <el-form-item label="套餐名称" prop="name">
                <el-input
                    v-model="queryParams.name"
                    class="!w-240px"
                    clearable
                    placeholder="请输入"
                />
            </el-form-item>
            <el-form-item label="分类:" prop="sampleTypeId">
                <el-tree-select
                    v-model="queryParams.sampleTypeId"
                    :data="sampleTypeOptions"
                    check-strictly
                    clearable
                    filterable
                    :render-after-expand="false"
                    style="width: 240px"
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
                    @click="handlePackageAction('add')">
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
        >
            <el-table-column align="left" fixed min-width="180" show-overflow-tooltip label="套餐名称" prop="name" />
            <el-table-column align="left" fixed min-width="120" label="分类" prop="sampleTypeName">
              <template #default="scope">
                <el-tag class="elTag" type="primary" v-if="scope.row.sampleTypeName">{{ scope.row.sampleTypeName }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column align="left" min-width="300" label="关联方法因子" show-overflow-tooltip prop="productsNameListStr" />
            <el-table-column align="left" min-width="150" label="价格(元)" prop="finalPrice" />
            <el-table-column align="left" min-width="300" label="备注" prop="remark" />
            <el-table-column
                label="创建时间"
                prop="createTime"
                :formatter="dateFormatter"
                width="180px"
            />
            <el-table-column 
                fixed="right" 
                label="操作" 
                align="left" 
                prop="type"
                width="120px"
            >
                <template #default="scope">
                  <el-button link type="primary" size="small" @click="handlePackageAction('edit', scope.row)">
                      修改
                  </el-button>
                  <el-button link type="danger" size="small" @click="handlePackageAction('delete', scope.row)">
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

        <template v-if="factorMethodPackageFormProps.show">
            <FactorMethodPackageFormDialog 
                :record="factorMethodPackageFormProps.record"
                :title="factorMethodPackageFormProps.title"
                :action="factorMethodPackageFormProps.action"
                :sampleTypeOptions="sampleTypeOptions"
                @close="handlePackageAction('close')"
                @complete="handlePackageAction('complete')"
            />
        </template>
    </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/dataFactorMethodPackage/index';
import * as SampleTypeApis from '@/api/data/sampleType/index';
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config';
import { cloneDeep } from 'lodash-es';
import { dateFormatter } from '@/utils/formatTime';
import FactorMethodPackageFormDialog from './components/FactorMethodPackageFormDialog/index.vue';
import type { IListItem } from './config';

const message = useMessage();

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryFormRef = ref();
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  sampleTypeId: undefined,
});

/** 套餐 弹窗 */
const factorMethodPackageFormProps = ref<{
  show: boolean
  record: any
  title: string
  action: 'add' | 'edit'
}>({
  show: false,
  record: null,
  title: '',
  action: 'add'
});

/** 分类 */
const sampleTypeOptions = ref<any>([])
const flatSampleTypeOptions = ref<any[]>([]);

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true

  const payload = {
    ...queryParams,
  };
  const { list: dataList, total: totalValue } = await apis.getProductPackageList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map(item => {
    const { products } = item;
    const finalPrice = (products || []).reduce((pre, cur: any) => {
      pre += (cur?.productRespVO?.price || 0);
      return pre;
    }, 0);
    const productsNameList = (products || []).map(i => {
      return i?.productRespVO?.name || ''
    }).filter(i => i);
    let productsNameListStr = '';
    if (productsNameList.length > 0) {
      productsNameListStr = `共${productsNameList.length}项：${productsNameList.join(';')}`;
    }

    return {
      ...item,
      finalPrice,
      productsNameListStr
    };
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteProductPackage(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 因子套餐操作
 */
const handlePackageAction = (
    action: 'add' | 'edit' | 'delete' | 'close' | 'complete', 
    record?: any
) => {
  if (action === 'add') {
    factorMethodPackageFormProps.value = {
      show: true,
      record: null,
      title: '新增因子套餐',
      action: 'add'
    };
  } else if (action === 'edit') {
    factorMethodPackageFormProps.value = {
      show: true,
      record: cloneDeep(record),
      title: '编辑因子套餐',
      action: 'edit'
    };
  } else if (action === 'delete') {
    handleDelete(record);
  } else if (action === 'close') {
    factorMethodPackageFormProps.value.show = false;
  } else if (action === 'complete') {
    factorMethodPackageFormProps.value.show = false;
    getList();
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
      SampleTypeApis.getSampleTypeList(sampleTypePayload)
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