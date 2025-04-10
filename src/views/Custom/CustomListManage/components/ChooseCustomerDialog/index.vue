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
        label-width="68px"
      >
        <el-form-item label="企业名称" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="联系人" prop="contacts">
          <el-input
            v-model="queryParams.contacts"
            class="!w-240px"
            clearable
            placeholder="请输入"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input
            v-model="queryParams.phone"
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
      <div class="table-head">
        <span>当前选择客户：</span>
        <template v-if="selectedCustomer">
          <el-tag 
            type="success" 
            closable
            @close="handleCloseCustomer"
          >{{ selectedCustomer?.name }}</el-tag>
        </template>
        <template v-else>
          <el-tag type="info">-- 未选择 --</el-tag>
        </template>
      </div>

      <el-table 
        v-loading="loading"
        :data="list"
        :width="1400"
        ref="radioTableRef"
        row-key="id"
      >
        <el-table-column type="selection" fixed width="40">
          <template #default="scope">
            <el-radio 
              class="radioTableControl"
              v-model="radio" 
              :label="scope.$index" 
              @change="handleRadioChange(scope.$index, scope.row)" 
            />
          </template>
        </el-table-column>
        <el-table-column align="left" fixed width="200" label="企业名称" prop="name" />
        <el-table-column align="left" width="150" label="联系人" prop="contacts" />
        <el-table-column align="left" width="120" label="联系电话" prop="phone" />
        <el-table-column align="left" min-width="250" label="地址" prop="address" />
        <!-- <el-table-column align="left" label="采样点位" prop="pointLocation" /> -->
        <!-- 类型 todo -->
        <!-- <el-table-column align="left" label="类型" prop="typeFormat" /> -->
        <el-table-column align="left" width="150" label="创建时间" prop="createTimeFormat" />
        <el-table-column 
          fixed="right" 
          label="操作" 
          align="center" 
          prop="type"
          width="200"
        >
          <template #default="scope">
            <template v-if="scope.row.pointLocation">
              <el-button link type="success" size="small" @click="togglePointLocation(true, scope.row)">
                查看采样点位
              </el-button>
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

      <template v-if="pointLocationProps.show">
        <PointLocationDialog 
          :title="pointLocationProps.title"
          :pointLocation="pointLocationProps.pointLocation"
          @close="togglePointLocation(false)"
        />
      </template>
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
import * as apis from '@/api/custom/customList/index';
import dayjs from 'dayjs';
import PointLocationDialog from '@/views/Custom/CustomListManage/components/PointLocationDialog/index.vue';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import type { IListItem, IOptions } from '@/views/Custom/CustomListManage/config';
const message = useMessage();

/** 弹窗是否展示 */
const dialogVisible = ref<boolean>(true);

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  contacts: '',
  phone: ''
})
const queryFormRef = ref() // 搜索的表单

const radio = ref('');
const selectedCustomer = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
/**
 * @function
 * @desc 单选
 */
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedCustomer.value = cloneDeep(row);
}

/** 传递的参数 */
const props = defineProps<{
  choosedCustomer: any
  title: string
}>();

/** emit事件 */
const emit = defineEmits(['close', 'complete']);

/** 坐标弹窗 */
const pointLocationProps = ref<{
  show: boolean
  title: string
  pointLocation: string
}>({
  show: false, title: '',
  pointLocation: '',
})

watch(() => props.choosedCustomer, (choosedCustomer) => {
  if (choosedCustomer) {
    selectedCustomer.value = choosedCustomer;
  }
}, { immediate: true })

/**
 * @function
 * @desc 删除选择的客户
 */
const handleCloseCustomer = () => {
  selectedCustomer.value = null;
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const payload = {
      ...queryParams
    };
    const { list: dataList, total: totalValue } = await apis.getCustomerList(payload);
    list.value = dataList.map((item, index) => {
      if (selectedCustomer.value && selectedCustomer.value.id === item.id) {
        radio.value = index;
      }

      return {
        ...item,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
      }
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
 * @desc 显示/关闭 坐标弹窗
 */
const togglePointLocation = (bool: boolean,  record?: any) => {
  if (bool) {
    const { pointLocation } = record;
    pointLocationProps.value = {
      show: true,
      title: `查看 "${record.name}" 采样点位参数信息`,
      pointLocation
    };
  } else {
    pointLocationProps.value.show = false;
  }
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
  if (!selectedCustomer.value) {
    message.warning(`请选择一个客户`);
    return;
  }

  emit('complete', selectedCustomer.value);
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<script lang="ts">
export default { name: 'ChooseCustomerDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>