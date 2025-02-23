<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1250"
    @close="cancel()"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="-mb-15px"
        label-width="100px"
      >
        <el-form-item label="名称" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="种类" prop="type">
          <el-select v-model="queryParams.type" clearable class="!w-240px" placeholder="请选择">
            <el-option
              v-for="dict in typeOptions"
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
          <el-button @click="handleAdd">
            <Icon class="mr-5px" icon="ep:plus" />
            新增价格
          </el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <div class="table-head">
        <span>当前选择的商品：</span>
        <template v-if="multipleSelection.length > 0">
          <template v-for="(selectPerson, index) in multipleSelection" :key="selectPerson.id">
              <el-tag 
                type="success" 
                class="table-head_tagItem"
                closable
                @close="handleCloseSelectGoods(index)"
              >{{ selectPerson?.name }}</el-tag>
          </template>
        </template>
        <template v-else>
          <el-tag type="info">-- 未选择 --</el-tag>
        </template>
      </div>

      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
        @selection-change="handleSelectionChange"
        ref="multipleTableRef"
        row-key="id"
      >
        <el-table-column align="left" fixed width="150" label="名称" prop="name" />
        <el-table-column align="left" min-width="100" label="种类" prop="typeFormat" />
        <el-table-column align="left" min-width="300" label="关联检测因子" prop="typeFormat" />
        <el-table-column align="left" min-width="150" label="价格" prop="price" />
        <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      </el-table>

      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="loading" type="primary" @click="submit()">完成选择</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import type { IListItem, IOptions } from '@/views/PriceQuote/PriceMallListManage/config';
import { ElTable } from 'element-plus';
import { cloneDeep, pick } from 'lodash-es';

const message = useMessage();

/** 表单数据 */
const dialogVisible = ref<boolean>(true);

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
  type: '',
});
const queryFormRef = ref() // 搜索的表单

const multipleTableRef = ref<InstanceType<typeof ElTable>>()

/** 传递的参数 */
const props = defineProps<{
  choosedGoodsList: any[]
  title: string
  min: number
  max: number
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
  console.log('val', val)
}

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
}


/**
 * @function
 * @desc 移除选择的人员
 */
const handleCloseSelectGoods = (index: number) => {
  multipleSelection.value.splice(index, 1);
}

/** 查询列表 */
const getList = async () => {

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
 * @desc 人员选择提交
 */
const submit = () => {
  if (multipleSelection.value.length < props?.min) {
    message.warning(`请至少选择${props.min}人`);
    return;
  }

  if (multipleSelection.value.length > props?.max) {
    message.warning(`人员选择不可超过${props.max}人`);
    return;
  }

  const result = multipleSelection.value.map(item => ({
    ...item
  }));

  emit('complete', result);
}

const initRowSelection = () => {
  const choosedList = props.choosedGoodsList;
  multipleSelection.value = choosedList;
}

/** 初始化 **/
onMounted(() => {
  getList().then(() => {
    initRowSelection();
  });
})
</script>
<script lang="ts">
export default { name: 'ChooseGoodsDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>