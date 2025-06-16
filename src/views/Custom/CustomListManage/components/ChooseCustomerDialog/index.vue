<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="1350"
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
          <template v-if="canAddCustomer">
            <el-button 
              type="primary"
              plain
              @click="handleCustomerAction('add')">
              <Icon class="mr-5px" icon="ep:plus" />
              新增客户
            </el-button>
          </template>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <!-- 列表 -->
    <ContentWrap>
      <div class="table-head">
        <span>当前选择客户：</span>

        <template v-if="multiple">
          <!-- 多选 -->
          <template v-if="multipleSelection.length > 0">
            <template v-for="(selectedCustomer, index) in multipleSelection" :key="selectedCustomer.id">
                <el-tag 
                  type="success" 
                  class="table-head_tagItem"
                  closable
                  @close="handleClearCustomer(index)"
                >{{ selectedCustomer?.name }}</el-tag>
            </template>
          </template>
          <template v-else>
            <el-tag type="info">-- 未选择 --</el-tag>
          </template>
        </template>
        <template v-else>
          <!-- 单选 -->
          <template v-if="selectedCustomer">
            <el-tag 
              type="success" 
              class="table-head_tagItem"
              closable
              @close="handleClearCustomer(-1)"
            >{{ selectedCustomer?.name }}</el-tag>
          </template>
          <template v-else>
            <el-tag type="info">-- 未选择 --</el-tag>
          </template>
        </template>
      </div>

      <template v-if="multiple">
        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          stripe
          @selection-change="handleSelectionChange"
          ref="multipleTableRef"
          row-key="id"
        >
          <el-table-column align="left" type="selection" width="55" />
          <el-table-column align="left" fixed width="300" show-overflow-tooltip label="企业名称" prop="name" />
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
              <el-button link type="primary" size="small" @click="handleCustomerAction('edit', scope.row)">
                修改
              </el-button>
              <template v-if="scope.row.pointLocation">
                <el-button link type="success" size="small" @click="togglePointLocation(true, scope.row)">
                  查看采样点位
                </el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template v-else>
        <el-table 
          v-loading="loading"
          :data="list"
          :width="1400"
          ref="radioTableRef"
          row-key="id"
          stripe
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
              <el-button link type="primary" size="small" @click="handleCustomerAction('edit', scope.row)">
                修改
              </el-button>
              <template v-if="scope.row.pointLocation">
                <el-button link type="success" size="small" @click="togglePointLocation(true, scope.row)">
                  查看采样点位
                </el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </template>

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

      <template v-if="customFormProps.show">
        <CustomFormDialog 
          :record="customFormProps.record"
          :title="customFormProps.title"
          :typeOptions="typeOptions"
          :action="customFormProps.action"
          :samplePointOptions="samplePointOptions"
          @close="handleCustomerAction('close')"
          @complete="handleCompleteCustomForm('complete')"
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
import CustomFormDialog from '@/views/Custom/CustomListManage/components/CustomFormDialog/index.vue';
import PointLocationDialog from '@/views/Custom/CustomListManage/components/PointLocationDialog/index.vue';
import { cloneDeep } from 'lodash-es';
import { ElTable } from 'element-plus';
import type { IListItem, IOptions } from '@/views/Custom/CustomListManage/config';
import { getTypeList, getSamplePointList } from '@/views/Custom/CustomListManage/config';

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
/** 选项 */
const typeOptions = ref<IOptions>(getTypeList());
const samplePointOptions = ref<IOptions>(getSamplePointList());

/** 客户表单弹窗 */
const customFormProps = ref<{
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

/**
 * @function
 * @desc 单选
 */
const radio = ref('');
const selectedCustomer = ref<any>(null);
const radioTableRef = ref<InstanceType<typeof ElTable>>();
const handleRadioChange = (index, row) => {
  radio.value = index;
  selectedCustomer.value = cloneDeep(row);
}

/**
 * @desc table多选
 */
const multipleSelection = ref<any[]>([])
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const handleSelectionChange = (val: any[]) => {
  multipleSelection.value = val;
}

/** 传递的参数 */
const props = defineProps<{
  choosedCustomer: any
  title: string
  multiple?: boolean
  range?: {
    max: number
    min: number
  },
  canAddCustomer?: boolean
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
  if (choosedCustomer && !props.multiple) {
    selectedCustomer.value = choosedCustomer;
  } else if (Array.isArray(choosedCustomer) && props.multiple) {
    /** 多选 */
    multipleSelection.value = choosedCustomer;
  }
}, { immediate: true })

/**
 * @function
 * @desc 删除选择的客户
 */
const handleClearCustomer = (index: number) => {
  if (props.multiple) {
    /** 多选 */
    multipleSelection.value.splice(index, 1);
  } else {
    /** 单选 */
    selectedCustomer.value = null;
    radio.value = '';
  }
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
      if (!props.multiple && selectedCustomer.value && selectedCustomer.value.id === item.id) {
        radio.value = index;
      }

      return {
        ...item,
        createTimeFormat: item.createTime ? dayjs(item.createTime).format('YYYY-MM-DD HH:mm') : '-'
      }
    });

    if (props.multiple) {
      nextTick(() => {
        const choosedIdList = (props.choosedCustomer || []).map(i => i.id);

        list.value.forEach((item: any) => {
          if (choosedIdList.includes(item.id)) {
            multipleTableRef.value?.toggleRowSelection(item, true);
          }
        });
      });
    }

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
 * @desc 客户操作
 */
 const handleCustomerAction = (
  action: 'add' | 'close' | 'complete' | 'edit' | 'view', 
  record?: any
) => {
  if (action === 'close') {
    /** 关闭弹窗 */
    customFormProps.value.show = false;
  } else if (action === 'add') {
    /** 新增 */
    customFormProps.value = {
      show: true,
      record: null,
      title: '新增客户',
      action: 'add'
    };
  } else if (action === 'complete') {
    /** 完成客户表单调整 */
    customFormProps.value.show = false;
    getList();
  } else if (action === 'edit') {
    /** 编辑客户 */
    customFormProps.value = {
      show: true,
      record: cloneDeep(record),
      title: '编辑客户',
      action: 'edit'
    };
  }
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
  if (!selectedCustomer.value) {
    message.warning(`请选择一个客户`);
    return;
  }

  emit('complete', selectedCustomer.value);
}

/**
 * @function
 * @desc 人员选择提交
 */
const submit = () => {
  if (props.multiple) {
    submitByMultiple();
  } else {
    submitBySingle();
  }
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