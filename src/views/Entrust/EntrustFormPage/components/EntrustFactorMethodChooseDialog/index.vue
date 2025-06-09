<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1300"
    @close="cancel()"
  >
    <el-tabs 
      v-model="activeTab" 
      class="entrustForm-tabs"
      @tab-change="handleTabChange"
    >
      <el-tab-pane label="从合同中选择方法因子" name="methodFactorByContract" />
      <el-tab-pane label="从方法因子库中选择" name="factorMethodByDB" />
    </el-tabs>

    <template v-if="activeTab === 'methodFactorByContract'">
      <ContentWrap>
        <ContentWrap>
          <el-table 
            :data="factorMethodListByContract"
            :width="1400"
            @selection-change="handleSelectionChange"
            ref="multipleTableRef"
          >
            <el-table-column align="left" type="selection" width="55" />
            <el-table-column align="left" label="检测因子" prop="name" />
            <el-table-column align="left" label="检测方法" prop="detectionMethodName" />
          </el-table>
        </ContentWrap>
      </ContentWrap>
    </template>

    <template v-if="activeTab === 'factorMethodByDB'">
      <ContentWrap>
        <!-- 搜索工作栏 -->
        <el-form
          ref="queryFormRef"
          :inline="true"
          :model="queryParams"
          class="-mb-15px"
          label-width="100px"
        >
          <el-form-item label="检测因子" prop="name">
            <el-input
              v-model="queryParams.name"
              class="!w-240px"
              clearable
              placeholder="请输入"
              @keyup.enter="handleQuery"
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
          </el-form-item>
        </el-form>
      </ContentWrap>

      <!-- 列表 -->
      <ContentWrap>
        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          @selection-change="handleSelectionChange"
          ref="multipleTableRef"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" label="检测因子" prop="name" />
          <el-table-column align="left" label="检测方法" prop="detectionMethodName" />
          <el-table-column align="left" width="100" label="是否化合物" prop="compoundFormat" />
          <el-table-column align="left" width="300" label="关联化合物" prop="compoundDetectionFactors">
            <template #default="scope">
              <template v-for="(item, index) in scope.row.compoundDetectionFactors" :key="index">
                <el-tag class="elTag" type="primary">{{ item.name }}</el-tag>
              </template>
              <template v-if="columnDataIsEmpty(scope.row.compoundDetectionFactors)">
                <span>无</span>
              </template>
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

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button :loading="formProps.loading" type="primary" @click="submit()">提交</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as QuotedPriceMallapis from '@/api/quotedPrice/mallList/index';
import { IListItem, IOptions, formatFactorMethodList } from '@/views/DataManage/FactorMethodListManage/config';
import { ElTable } from 'element-plus';
import { cloneDeep } from 'lodash-es';

const message = useMessage();

/** 传递的参数 */
const props = defineProps<{
  contractMethodList: any[]
  choosedMethod: any
  multiple: boolean
  title: string
  range?: {
    max: number
    min: number
  }
}>();

console.log('props.contractMethodList', props.contractMethodList)

/** tab值 */
const activeTab = ref<'methodFactorByContract' | 'factorMethodByDB'>('methodFactorByContract');

const dialogVisible = ref<boolean>(true);

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryFormRef = ref() // 搜索的表单
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  name: '',
});
const formProps = ref<{
  loading: boolean
}>({
  loading: false
});

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedfactorMethod = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedfactorMethod.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

/** 从合同中获取的方法因子 */
const factorMethodListByContract = ref<IListItem[]>([]);

/**
 * @function
 * @desc 取消
 */
const cancel = () => {
  emit('close');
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
 * @desc column数据是否为空
 * @param data 
 */
 const columnDataIsEmpty = (data: any) => {
  if (!data || Array.isArray(data) && data.length === 0) {
    return true
  } else {
    return false;
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true

  const payload = {
    ...queryParams,
  }
  const { list: dataList, total: totalValue } = await QuotedPriceMallapis.getMallList(payload).finally(() => {
    loading.value = false
  });
  list.value = dataList.map((item, index) => {
    if (!props.multiple && selectedfactorMethod.value && selectedfactorMethod.value.id === item.id) {
      radio.value = index;
    }

    const { detectionFactors } = item;
    let detectionMethodName = '';
    let compound = '0';
    let compoundDetectionFactors = [];
    if (Array.isArray(detectionFactors) && detectionFactors.length > 0) {
      const detectionFactor = detectionFactors[0];
      detectionMethodName = detectionFactor['detectionMethodName'];
      compound = detectionFactor['compound'];
      compoundDetectionFactors = detectionFactor['compoundDetectionFactors'];
    }

    if (props.multiple) {
      nextTick(() => {
        const choosedIdList = (props.choosedMethod || []).map(i => i.id);

        list.value.forEach((item: any) => {
          if (choosedIdList.includes(item.id)) {
            multipleTableRef.value?.toggleRowSelection(item, true);
          }
        });
      });
    }
    
    return {
      ...item,
      compoundFormat: Number(compound) === 1 ? '是' : '否',
      compoundDetectionFactors,
      detectionMethodName
    }
  });
  total.value = totalValue;
}

/**
 * @function
 * @desc tab切换
 */
const handleTabChange = (name: string) => {
  if (name === 'factorMethodByDB') {
    nextTick(() => {
      resetQuery();
    });
  }
}

/**
 * @function
 * @desc 多选提交
 */
const submitByMultiple = () => {
  if (multipleSelection.value.length === 0) {
    message.warning(`请选择至少一个`);
    return;
  }

  if (props.range) {
    const { min, max } = props.range;
    if (multipleSelection.value.length < min) {
      message.warning(`请至少选择${min}个`);
      return;
    }

    if (multipleSelection.value.length > max) {
      message.warning(`不可超过${max}个`);
      return;
    }
  }

  emit('complete', cloneDeep(multipleSelection.value));
}

/**
 * @function
 * @desc 单选
 */
const submitBySingle = () => {
  if (!selectedfactorMethod.value) {
    message.warning(`请选择一个`);
    return;
  }

  emit('complete', cloneDeep(selectedfactorMethod.value));
}

/**
 * @function
 * @desc 提交
 */
const submit = () => {
  if (props.multiple) {
    submitByMultiple();
  } else {
    submitBySingle();
  }
}

onMounted(() => {
  if (Array.isArray(props.contractMethodList) && props.contractMethodList.length > 0) {
    factorMethodListByContract.value = formatFactorMethodList(props.contractMethodList);
  }
})
</script>
<script lang="ts">
export default { name: 'EntrustFactorMethodChooseDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>