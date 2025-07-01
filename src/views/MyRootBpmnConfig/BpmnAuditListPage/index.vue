<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入任务名称"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
      </el-form-item>

      <el-form-item label="" prop="category" class="absolute right-130px">
        <el-select
          v-model="queryParams.category"
          placeholder="请选择流程分类"
          class="!w-155px"
          @change="handleQuery"
        >
          <el-option
            v-for="category in categoryList"
            :key="category.code"
            :label="category.name"
            :value="category.code"
          />
        </el-select>
      </el-form-item>

      <!-- 高级筛选 -->
      <el-form-item :style="{ position: 'absolute', right: '0px' }">
        <el-popover
          :visible="showPopover"
          persistent
          :width="400"
          :show-arrow="false"
          placement="bottom-end"
        >
          <template #reference>
            <el-button @click="showPopover = !showPopover">
              <Icon icon="ep:plus" class="mr-5px" />高级筛选
            </el-button>
          </template>
          <el-form-item
            label="所属流程"
            class="font-bold"
            label-position="top"
            prop="processDefinitionKey"
          >
            <el-select
              v-model="queryParams.processDefinitionKey"
              placeholder="请选择流程定义"
              clearable
              @change="handleQuery"
              class="!w-390px"
            >
              <el-option
                v-for="item in processDefinitionList"
                :key="item.key"
                :label="item.name"
                :value="item.key"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="发起时间" class="bold-label" label-position="top" prop="createTime">
            <el-date-picker
              v-model="queryParams.createTime"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item class="bold-label" label-position="top">
            <el-button @click="handleQuery"> 确认</el-button>
            <el-button @click="showPopover = false"> 取消</el-button>
            <el-button @click="resetQuery"> 清空</el-button>
          </el-form-item>
        </el-popover>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" stripe :data="list">
      <el-table-column align="left" min-width="200" label="流程" prop="processInstance.name" width="180" />
      <el-table-column
        align="left"
        label="发起人"
        prop="processInstance.startUser.nickname"
        min-width="150"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="left"
        label="发起时间"
        prop="createTime"
        width="180"
      />
      <el-table-column align="left" label="当前任务" prop="name" min-width="200" show-overflow-tooltip />
      <el-table-column
        :formatter="dateFormatter"
        align="left"
        label="任务时间"
        prop="createTime"
        width="180"
      />
      <el-table-column
        align="left"
        label="流程编号"
        min-width="250"
        prop="processInstanceId"
        :show-overflow-tooltip="true"
      />
      <el-table-column align="left" label="任务编号" min-width="250" prop="id" :show-overflow-tooltip="true" />
      <el-table-column align="left" label="操作" fixed="right" width="80">
        <template #default="scope">
          <el-button link type="primary" @click="handleAudit(scope.row)">办理</el-button>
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
import { dateFormatter } from '@/utils/formatTime'
import * as TaskApi from '@/api/bpm/task'
import { CategoryApi, CategoryVO } from '@/api/bpm/category'
import * as DefinitionApi from '@/api/bpm/definition';
import type { IProcessOption } from '@/views/MyRootBpmnConfig/BpmnProcessConfig/index';

defineOptions({ name: 'BpmTodoTask' })

const { push } = useRouter() // 路由

/** 传递的参数 */
const props = defineProps<{
  filterObject: any
}>();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const processDefinitionList = ref<any[]>([]) // 流程定义列表
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  category: undefined,
  processDefinitionKey: '',
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const categoryList = ref<CategoryVO[]>([]) // 流程分类列表
const showPopover = ref(false) // 高级筛选是否展示

/** 查询任务列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskApi.getTaskTodoPage(queryParams);
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 处理审批按钮 */
const handleAudit = (row: any) => {
  debugger
  push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstance.id,
      taskId: row.id,
      /** TODO 需要获取 processDefinitionKey */
      // ...processDefinitionKey && {
      //   processDefinitionKey: processDefinitionKey
      // }
    }
  })
}

const isArrayHadData = (list: any[]) => {
  return Array.isArray(list) && list.length > 0
}

/**
 * @function
 * @desc 数据过滤
 */
const filterOptions = ({
  originCategoryList,
  originProcessDefinitionList
}: {
  originCategoryList: CategoryVO[],
  originProcessDefinitionList: any[]
}) => {
  if (!props.filterObject) {
    return {
      finalCategoryList: originCategoryList,
      finalProcessDefinitionList: originProcessDefinitionList,
      initSearchParams: null
    }
  }

  const { 
    includeCategory, excludeCategory,
    includeProcessDefinitionKeyList, excludeProcessDefinitionKeyList
  } = props.filterObject;

  let finalCategoryList: CategoryVO[] = [];
  if (isArrayHadData(includeCategory)) {
    finalCategoryList = originCategoryList.filter(i => includeCategory.includes(i.code));
  } else if (isArrayHadData(excludeCategory)) {
    finalCategoryList = originCategoryList.filter(i => !(excludeCategory.includes(i.code)));
  }

  let finalProcessDefinitionList: any[] = [];
  if (isArrayHadData(includeProcessDefinitionKeyList)) {
    finalProcessDefinitionList = originProcessDefinitionList.filter(i => includeProcessDefinitionKeyList.includes(i.key));
  } else if (isArrayHadData(excludeProcessDefinitionKeyList)) {
    finalProcessDefinitionList = originProcessDefinitionList.filter(i => !(excludeProcessDefinitionKeyList.includes(i.key)));
  }

  const initSearchParams: any = {};
  if (isArrayHadData(finalCategoryList)) {
    initSearchParams.category = finalCategoryList[0]['code'];
  }

  if (isArrayHadData(finalProcessDefinitionList)) {
    /** TODO: 暂时注释 */
    // initSearchParams.processDefinitionKey = finalProcessDefinitionList[0]['key'];
  } 

  return {
    finalCategoryList, finalProcessDefinitionList,
    initSearchParams
  }
}

/** 初始化 **/
onMounted(async () => {
  /** 获取流程分类 */
  const originCategoryList = await CategoryApi.getCategorySimpleList()
  /** 获取流程定义列表 */
  const originProcessDefinitionList = await DefinitionApi.getSimpleProcessDefinitionList()
  /** 数据过滤 */
  const { finalCategoryList, finalProcessDefinitionList,
    initSearchParams
  } = filterOptions({ originCategoryList, originProcessDefinitionList })
  
  /** 选项赋值 */
  categoryList.value = finalCategoryList;
  processDefinitionList.value = finalProcessDefinitionList;
  if (initSearchParams) {
    Object.assign(queryParams, {
      ...initSearchParams
    });
  }

  await getList();
})
</script>
<script lang="ts">
export default { name: 'BpmnAuditListPage' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
