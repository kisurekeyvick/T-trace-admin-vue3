<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
    @close="cancel()"
  >
    <el-tabs 
      v-model="activeName"
      @tab-click="handleSwitchTab()"
      type="border-card">
      <el-tab-pane label="已分配" name="userFactor">
        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          stripe
          row-key="id"
        >
          <el-table-column align="left" label="检测因子" prop="detectionName" />
          <el-table-column align="left" label="检测方法" prop="detectionMethodName" />
          <!-- <el-table-column align="left" label="产品ID" prop="productId" /> -->
          <el-table-column 
            fixed="right" 
            label="操作" 
            align="center" 
            prop="type"
            width="100"
          >
            <template #default="scope">
              <el-button link type="danger" size="small" @click="handleDelete(scope.row.id)">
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
          @pagination="getSliceList"
        />
      </el-tab-pane>
      <el-tab-pane label="从检测因子库中选择" name="factorList">
        <ChooseFactorMethodList 
          :choosedFactor="choosedFactor"
          :multiple="multiple"
          :range="range"
          :disableIdList="productIdList"
          ref="ChooseFactorMethodListRef"
        />
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="dialog-footer">
        <template v-if="activeName === 'userFactor'">
          <el-button @click="cancel()">关闭</el-button>
        </template>
        <template v-else>
          <el-button :loading="loading" type="primary" @click="submit()">点击分配</el-button>
        </template>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as apis from '@/api/data/productUser/index';
import ChooseFactorMethodList from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodList/index.vue';

/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  choosedFactor: any
  title: string
  multiple?: boolean
  range?: {
    max: number
    min: number
  },
  userId: any
}>();

const ChooseFactorMethodListRef = ref<any>(null);

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

const activeName = ref<string>('userFactor');

/** 
 * @desc 禁用可选的因子id
 *       理由：之前已经配置过的，不能再次让用户去选择
 */
const productIdList = ref<string[]>([]);

/** 当前用户拥有的检测能力 */
const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
/** 缓存的列表总数 */
const storeList = ref<any[]>([]);
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
});

/**
 * @function
 * @desc 本地分页
 */
const getSliceList = (params?: any) => {
  const start = (queryParams.pageNo - 1) * queryParams.pageSize;
  const endt = queryParams.pageNo * queryParams.pageSize;
  list.value = storeList.value.slice(start, endt);
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await apis.getProductUserFactorList({
      pageNo: 1,
      pageSize: -1,
      userId: props.userId
    })
    storeList.value = data.list;
    total.value = data.total;
    productIdList.value = data.list.map(i => i.productId);

    nextTick(() => {
      getSliceList();
    });
  } finally {
    loading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await apis.deleteProductUserFactor(id)
    message.success('删除成功')
    // 刷新列表
    await getList()
  } catch {}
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
 * @desc 人员选择提交
 */
const submit = () => {
  const data = ChooseFactorMethodListRef?.value.onSubmit();
  if (Array.isArray(data) && data.length === 0) {
    message.success('请至少选择一个检测能力');
    return;
  }

  const payload = {
    userId: props.userId,
    productId: data.map(i => i.id)
  };

  apis.createProductUserFactor(payload).then((res) => {
    if (res) {
      message.success('配置成功');
      ChooseFactorMethodListRef?.value?.onReset().then(() => {
        activeName.value = 'userFactor';
        handleSwitchTab();
      });
    }
  });
  // emit('complete', data);
}

/**
 * @function
 * @desc 切换tab
 */
const handleSwitchTab = () => {
  if (activeName.value === 'userFactor') {
    getList();
  } else {
    //
  }
}

onMounted(() => {
  getList();
})
</script>
<script lang="ts">
export default { name: 'AssignUserFactorMethodDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>