<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="100px"
    >
      <el-form-item label="型号规格" prop="modelNumber">
        <el-input
          v-model="queryParams.modelNumber"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="仪器名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="仪器编号" prop="code">
        <el-input
          v-model="queryParams.code"
          class="!w-240px"
          clearable
          placeholder="请输入"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="使用科室" prop="useDepartment">
        <el-tree-select 
          v-model="queryParams.useDepartment"
          :data="deptOptions"
          clearable 
          :check-strictly=true
          :props="{
            children: 'children',
            label: 'name',
            value: 'id',
          }"
          class="!w-240px" 
          filterable
          placeholder="请选择"
        />
      </el-form-item>
      <el-form-item label="设备状态" prop="status">
        <el-select v-model="queryParams.status" clearable class="!w-240px" placeholder="请选择">
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="检定有效期至" prop="verificationExpirationDate">
        <el-date-picker
          v-model="queryParams.verificationExpirationDate"
          type="daterange"
          start-placeholder="开始时间"
          end-placeholder="开始时间"
          class="!w-240px" 
          format="YYYY-MM-DD"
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
          @click="handleAdd">
          <Icon class="mr-5px" icon="ep:plus" />
          新增仪器
        </el-button>
        <el-button 
          type="success"
          plain
          @click="toggleShowImportDialog(true)">
          <Icon class="mr-5px" icon="ep:upload" />
          导入仪器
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
      <el-table-column align="left" fixed min-width="200" show-overflow-tooltip label="型号规格" prop="modelNumber" />
      <el-table-column align="left" fixed min-width="200" show-overflow-tooltip label="仪器名称" prop="name" />
      <el-table-column align="left" min-width="200" show-overflow-tooltip label="仪器编号" prop="code" />

      <!-- TODO -->
      <el-table-column align="left" width="200" label="检定有效期" prop="verificationExpirationDateFormat" />
      <!-- TODO -->
      <el-table-column align="left" width="150" label="期间核查时间" prop="checkDate" />

      <el-table-column align="left" width="150" label="使用科室" prop="useDepartmentName" />
      <el-table-column align="left" width="120" label="保管人员" prop="custodianUserNames" />
      <el-table-column align="left" width="80" label="检定" prop="verificationAttributeFormat" />

      <el-table-column align="left" min-width="300" label="是否到期" prop="whetherExpiredFormat" />

      <el-table-column align="left" min-width="100" label="仪器类型" prop="middleCategoryFormat" />
      <el-table-column align="left" min-width="100" label="设备状态" prop="status">
        <template #default="scope">
          <el-tag>{{ scope.row.statusFormat }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="left" min-width="300" label="备注" prop="remark" />
      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="350"
      >
        <template #default="scope">
          <el-button link type="primary" size="small" @click="handleEdit(scope.row)">
            修改
          </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
            删除
          </el-button>

          <el-button type="success" size="small" @click="handleQuickPrint(scope.row.code)">
            打印标签
          </el-button>

          <el-button type="warning" size="small"  @click="handlePrintAction('show', scope.row)">
            预览打印标签
          </el-button>

          <!-- <el-button type="warning" size="small"  @click="handleViewRecord(scope.row)">
            生涯
          </el-button> -->


          <el-dropdown>
            <span class="el-dropdown-link">
              更多
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleViewRecord(scope.row)">
                  生涯
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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

    <template v-if="apparatusFormProps.show">
      <InstrumentFormDialog 
        :record="apparatusFormProps.record"
        :title="apparatusFormProps.title"
        :action="apparatusFormProps.action"
        :instrumentTypeOptions="instrumentTypeOptions"
        :statusOptions="statusOptions"
        :deptOptions="deptOptions"
        :checkTypeOptions="checkTypeOptions"
        @close="handleCancelApparatusForm"
        @complete="handleCompleteApparatusForm"
      />
    </template>

    <template v-if="importProps.show">
      <InstrumentImportDialog 
        @close="toggleShowImportDialog(false)"
        @complete="handleCompleteImport"
      />
    </template>

    <template v-if="browserPrintProps.show">
      <BrowserPrint
        :content="browserPrintProps.content"
        @close="handlePrintAction('close')"
        @complete="handlePrintAction('complete')"
      />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as apis from '@/api/apparatus/instrument/index';
import * as DictDataApi from '@/api/system/dict/dict.data';
import * as DeptApis from '@/api/system/dept/index';
import { handleTree } from '@/utils/tree';
import dayjs from 'dayjs';
import BrowserPrint from '@/components/BrowserPrint/index.vue';
import InstrumentFormDialog from '@/views/Apparatus/ArchiveFile/InstrumentListManage/components/InstrumentFormDialog/index.vue';
import InstrumentImportDialog from '@/views/Apparatus/ArchiveFile/InstrumentListManage/components/InstrumentImportDialog/index.vue';
import { cloneDeep, pick, omit } from 'lodash-es';
import type { IListItem, IOptions } from './config';
import { getStatusOptionsList, getCheckTypeOptionsList, whetherExpiredList } from './config';
import BrowserPrintService from '@/utils/browserPrint';


const message = useMessage();

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<IListItem[]>([]) // 列表的数据
const queryParams = reactive<any>({
  pageNo: 1,
  pageSize: 10,
  /** 型号规格 */
  modelNumber: '',
  /** 仪器名称 */
  name: '',
  /** 仪器编号 */
  code: '',
  /** 使用科室 */
  useDepartment: '',
  /** 设备状态 */
  status: '',
});

/** 使用科室 */
const deptOptions = ref<any[]>([])

/** 采样仪器类型 */
const instrumentTypeOptions = ref<any[]>([]);
/** 仪器状态 */
const statusOptions = ref<IOptions>(getStatusOptionsList());
/** 检定选项 */
const checkTypeOptions = ref<IOptions>(getCheckTypeOptionsList());

const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 仪器表单弹窗 */
const apparatusFormProps = ref<{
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

/** 仪器文件上传 */
const importProps = ref<{
  show: boolean
}>({ show: false });

const browserPrintProps = ref<{
  content: string
  show: boolean
}>({
  content: '',
  show: false 
});

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const otherPayload = {};
    const { verificationExpirationDate } = queryParams;
    if (Array.isArray(verificationExpirationDate) && verificationExpirationDate.length > 0) {
      const [start, end] = verificationExpirationDate;
      Object.assign(otherPayload, {
        verificationExpirationDate: `${dayjs(start).format('YYYY-MM-DD 00:00:00')},${dayjs(end).format('YYYY-MM-DD 23:59:59')}`
      });
    }

    const payload = {
      ...omit(queryParams, ['verificationExpirationDate']),
      ...otherPayload,
    };
    const { list: dataList, total: totalValue } = await apis.getInstrumentList(payload);
    list.value = dataList.map(item => {
      const { status, middleCategory, verificationAttribute, whetherExpired } = item;
      const statusTarget = statusOptions.value.find(i => i.value === status);
      const middleCategoryTarget = instrumentTypeOptions.value.find(i => i.value === middleCategory);
      const checkTypeTarget = checkTypeOptions.value.find(i => Number(i.value) === Number(verificationAttribute));

      return {
        ...item,
        verificationAttributeFormat: checkTypeTarget ? checkTypeTarget.label : '',
        middleCategoryFormat: middleCategoryTarget?.label || '',
        statusFormat: statusTarget ? statusTarget.label : '',
        whetherExpiredFormat: whetherExpiredList[whetherExpired] || '' 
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
 * @desc 添加仪器
 */
const handleAdd = () => {
  apparatusFormProps.value = {
    show: true,
    record: null,
    title: '新增仪器',
    action: 'add'
  };
}

/**
 * @function
 * @desc 打印仪器编码
 */
const handlePrintAction = (action: 'show' | 'close' | 'complete', record) => {
  if (action === 'show') {
    browserPrintProps.value = {
      show: true,
      content: record.code
    };
  } else if (action === 'close' || action === 'complete') {
    browserPrintProps.value.show = false;
  }
}



const handleQuickPrint = async (code: string) => {
  try {
    await BrowserPrintService.printLabelAuto("TLG2504412002");//13位编号
    message.success('快捷打印成功');
  } catch (e) {
    console.error('快捷打印失败：', e);
    message.error('快捷打印失败，请检查设备连接');
  }
};


/**
 * @function
 * @desc 仪器的生涯
 */
const handleViewRecord = (record) => {

}

/**
 * @function
 * @desc 编辑仪器
 */
const handleEdit = (record) => {
  apparatusFormProps.value = {
    show: true,
    record: cloneDeep(record),
    title: '编辑仪器',
    action: 'edit'
  };
}

/**
 * @function
 * @desc 取消表单编辑
 */
const handleCancelApparatusForm = () => {
  apparatusFormProps.value.show = false;
}

/**
 * @function
 * @desc 完成仪器表单编辑
 */
const handleCompleteApparatusForm = () => {
  handleCancelApparatusForm();
  getList();
}

/**
 * @function
 * @desc 导入仪器
 */
const toggleShowImportDialog = (bool: boolean) => {
  importProps.value.show = bool;
}

/**
 * @function
 * @desc 完成导入
 */
const handleCompleteImport = () => {
  toggleShowImportDialog(false);
  getList();
}

/**
 * @function
 * @desc 删除
 */
 const handleDelete = async (record) => {
  try {
    // 删除的二次确认
    await message.confirm(`是否确认删除 "${record.name}" ?`, '提示');
    
    apis.deleteInstrument(record.id).then(() => {
      message.success('删除成功');
      getList();
    });
  } catch {}
}

/**
 * @function
 * @desc 加载词典数据
 */
 const loadDictData = () => {
  const instrumentPayload = {
    dictType: 'instrument_classification',
    pageNo: 1,
    pageSize: 50
  };

  return new Promise((resolve, reject) => {
    Promise.all([
      DictDataApi.getDictDataPage(instrumentPayload),
      DeptApis.getDeptPage({
        pageNo: 1,
        pageSize: 100,
      })
    ]).then(res => {
      const [instrumentRes, deptRes] = res;
      instrumentTypeOptions.value = instrumentRes.list;
      deptOptions.value = handleTree(deptRes);

      resolve('');
    });
  });
}

/** 初始化 **/
onMounted(() => {
  loadDictData().then(() => {
    getList();
  });
})
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>