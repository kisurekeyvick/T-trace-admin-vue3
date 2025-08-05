<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="仪器分类" prop="classification">
        <el-select 
          v-model="queryParams.classification" 
          class="!w-240px" clearable placeholder="请选择">
          <el-option
            v-for="dict in classifyOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="仪器标签" prop="labels">
        <el-select 
          v-model="queryParams.labels" 
          multiple
          :collapse-tags="true"
          :max-collapse-tags="2"
          class="!w-300px" clearable placeholder="请选择">
          <el-option
            v-for="dict in tagsOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
          @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table 
      v-loading="loading"
      :data="list"
      :width="1400"
      stripe
    >
      <el-table-column align="left" fixed min-width="150" label="仪器分类" show-overflow-tooltip prop="classificationFormat" />
      <el-table-column align="left" fixed min-width="150" show-overflow-tooltip label="仪器名称" prop="name" />
      <el-table-column align="left" min-width="250" label="仪器标签" prop="labelsList">
        <template #default="scope">
          <template v-for="(labelItem, index) in scope.row.labelsList" :key="index">
            <template v-if="index > 0">
              <el-divider direction="vertical" />
            </template>
            <el-tag class="elTag">{{ labelItem }}</el-tag>
          </template>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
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
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            修改
          </el-button>
          <el-button link type="primary" size="danger" @click="handleDelete(scope.row)">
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

    <template v-if="formDialogProps.show">
      <InstrumentClassifyFormDialog 
        :title="formDialogProps.title"
        :record="formDialogProps.record"
        :action="formDialogProps.action"
        :classifyOptions="classifyOptions"
        :tagsOptions="tagsOptions"
        @close="handleCancelFormDialog"
        @complete="handleCompleteFormDialog"
      />
    </template>
    
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/apparatus/classify/index';
import { getStrDictOptions, DICT_TYPE } from '@/utils/dict';
import { dateFormatter } from '@/utils/formatTime';
import { cloneDeep, omit, pick } from 'lodash-es';
import InstrumentClassifyFormDialog from '@/views/Apparatus/InstrumentClassifyListManage/componnets/FormDialog/index.vue';
import type { IListItem } from './config';
import { getStatusOptions } from './config';
import dayjs from 'dayjs';

const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  /** 分类 */
  classification: '',
  /** 名称 */
  name: '',
  /** 标签 */
  labels: []
});
const queryFormRef = ref();

/** 分类 */
const classifyOptions = ref<any[]>([])
/** 标签 */
const tagsOptions = ref<any[]>([])

/** 表单弹窗 */
const formDialogProps = ref<{
  show: boolean
  title: string
  record: any
  action: 'add' | 'edit'
}>({
  show: false,
  title: '',
  record: null,
  action: 'add'
})

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...omit(queryParams, ['labels']),
      ...Array.isArray(queryParams.labels) && {
        labels: queryParams.labels.join(',')
      }
    };
    const { list: dataList, total: totalValue } = await apis.getClassifyList(payload);
    list.value = dataList.map(item => {
      const { classification, createTime, labels } = item;
      const classificationTarget = classifyOptions.value.find(i => i.value === classification);
      const labelsArr = labels.split(',');
      let labelsList: string[] = [];

      if (Array.isArray(labelsArr) && labelsArr.length > 0) {
        labelsList = labelsArr.map(label => {
          const target = tagsOptions.value.find(i => Number(i.value) === Number(label));
          return target ? target.label : null
        }).filter(i => i);
      }

      console.log('labelsList', labelsList)
      return {
        ...item,
        classificationFormat: classificationTarget ? classificationTarget.label : classification,
        labelsList
      }
    });
    total.value = totalValue;
  } finally {
    loading.value = false
  }
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/**
 * @function
 * @desc 加载词典数据
 */
const loadDictData = () => {
  return new Promise((resolve, reject) => {
    classifyOptions.value = getStrDictOptions(DICT_TYPE.Instrument_Classification);
    tagsOptions.value = getStrDictOptions(DICT_TYPE.Instrument_Tag);
    resolve('');
  });
}

const handleAdd = () => {
  Object.assign(formDialogProps.value, {
    show: true,
    title: '新增仪器分类',
    record: null,
    action: 'add'
  })
}

/**
 * @function
 * @desc 编辑
 */
const handleEdit = (record) => {
  Object.assign(formDialogProps.value, {
    show: true,
    title: '编辑仪器分类',
    record: cloneDeep(record),
    action: 'edit'
  })
}

/**
 * @function
 * @desc 取消表单
 */
const handleCancelFormDialog = () => {
  formDialogProps.value.show = false;
}

/**
 * @function
 * @desc 完成表单
 */
const handleCompleteFormDialog = () => {
  handleCancelFormDialog();
  handleQuery();
}

/**
 * @function
 * @desc 删除
 */
const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除?`, '提示');
    
    apis.deleteClassify(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList()
  })
})
</script>
<style lang="scss" scoped>
.elTag {
  margin-bottom: 6px;
}
</style>