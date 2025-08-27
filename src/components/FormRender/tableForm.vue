<template>
  <div class="TableFormRender">
    <DefineTemplate v-slot="{ columnItem, scope }">
      <template v-if="FormControlEnum.text === columnItem.type">
        <span>{{ scope.row[columnItem.prop] }}</span>
      </template>
      <template v-else-if="FormControlEnum.input === columnItem.type">
        <el-input 
          v-model="scope.row[columnItem.prop]"
          placeholder="请输入"
          clearable
          :class="columnItem?.formControlConfig?.class || ''"
        />
      </template>
      <template v-else-if="FormControlEnum.number === columnItem.type">
        <el-input-number 
          v-model="scope.row[columnItem.prop]" 
          controls-position="right" 
          clearable
          :class="columnItem?.formControlConfig?.class || ''"
        />
      </template>
      <template v-else-if="FormControlEnum.select === columnItem.type">
        <el-select 
          v-model="scope.row[columnItem.prop]"  
          placeholder="请选择" 
          clearable
          :class="columnItem?.formControlConfig?.class || ''"
        >
          <el-option
            v-for="item in columnItem.formControlConfig.options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </template>
      <template v-else-if="FormControlEnum.radio === columnItem.type">
        <el-radio-group 
          v-model="scope.row[columnItem.prop]" 
        >
          <template v-for="(item, itemIndex) in columnItem.formControlConfig.options" :key="itemIndex">
            <el-radio :value="item.value">{{ item.label }}</el-radio>
          </template>
        </el-radio-group>
      </template>
      <template v-else-if="FormControlEnum.treeSelect === columnItem.type">
        <el-tree-select
          v-model="scope.row[columnItem.prop]"
          :data="columnItem.formControlConfig.options"
          :render-after-expand="false"
          clearable
        />
      </template>
      <template v-else-if="FormControlEnum.switch === columnItem.type">
        <el-switch v-model="scope.row[columnItem.prop]" />
      </template>
      <template v-else-if="FormControlEnum.datePicker === columnItem.type">
        <el-date-picker
          v-model="scope.row[columnItem.prop]"
          :type="columnItem.formControlConfig.type"
          class="!w-200px"
          placeholder="请选择"
          clearable
        />
      </template>
      <template v-else-if="FormControlEnum.timePicker === columnItem.type">
        <el-time-picker
          v-model="scope.row[columnItem.prop]"
          placeholder="请选择"
          class="!w-200px"
          clearable
        />
      </template>
    </DefineTemplate>

    <DefineHeadTemplate v-slot="{ columnItem }">
      <div class="elHeadCon" v-if="Array.isArray(columnItem.label)">
        <template v-for="(labelItem, index) in columnItem.label" :key="index">
          <div :class="'headerCon' + (index + 1)">{{ labelItem }}</div>
          <template v-if="index !== 0">
            <div class="headerLine"></div>
          </template>
        </template>

        <div v-if="columnItem?.header?.sameValueBtn">
          <el-tag 
            type="danger" class="sameValue" size="small"
            @click="handleColumnClick(columnItem, { action: 'sameValue' })">
            同值
          </el-tag>
        </div>
      </div>
      <div class="elHeadCommon" v-else>
        {{ columnItem.label }}

        <div v-if="columnItem?.header?.sameValueBtn">
          <el-tag 
            type="danger" class="sameValue" size="small"
            @click="handleColumnClick(columnItem, { action: 'sameValue' })">
            同值
          </el-tag>
        </div>
      </div>
    </DefineHeadTemplate>

    <el-table
      v-loading="loading"
      :data="formDataList"
      :width="1400"
      border
    >
      <template v-for="(columnItem) in formColumn" :key="columnItem.uuid">
        <template v-if="Array.isArray(columnItem.children) && columnItem.children.length > 0">
          <el-table-column 
            align="center" 
            :min-width="columnItem.minWidth || 200" 
          >
            <template #header>
              <ReuseHeadTemplate :columnItem="columnItem" />
            </template>

            <template v-for="(child, index) in columnItem.children" :key="index">
                <el-table-column 
                  align="center" 
                  :min-width="child.minWidth || 200" 
                  :label="child.label" 
                  :prop="child.prop"
                >
                  <template #default="scope">
                    <ReuseTemplate :columnItem="child" :scope="scope" />
                  </template>
                </el-table-column>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column 
            align="center" 
            :min-width="columnItem.minWidth || 200"
            :prop="columnItem.prop"
          >
            <template #header>
              <ReuseHeadTemplate :columnItem="columnItem" />
            </template>

            <template #default="scope">
              <ReuseTemplate :columnItem="columnItem" :scope="scope" />
            </template>
          </el-table-column>
        </template>
      </template>

      <el-table-column 
        fixed="right" 
        label="操作" 
        align="center" 
        prop="type"
        width="100"
      >
        <template #default="scope">
          <template v-if="canRelease">
            <el-button link type="danger" size="small" 
              @click="handleTableAction('release', scope.row)">
              释放
            </el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script lang="ts" setup>
  import { h } from 'vue';
  import { cloneDeep } from 'lodash-es';
  import { useReusableTemplate } from './useReusableTemplate';
  import { FormControlEnum, parseTableFromJson } from './config';
  import type { IFormColumn } from './config';
  
  /** 传递的参数 */
  const props = defineProps<{
    formJson: string;
    value: any
    canRelease: boolean
  }>();
  
  /** emit事件 */
  const emit = defineEmits(['change']);

  const [DefineTemplate, ReuseTemplate] = useReusableTemplate<{ 
    columnItem: IFormColumn; 
    scope: any
  }>();

  const [DefineHeadTemplate, ReuseHeadTemplate] = useReusableTemplate<{ 
    columnItem: IFormColumn; 
    scope: any
  }>();
  
  const loading = ref(false);
  const formDataList = ref<any>([]);
  const formColumn = ref<IFormColumn[]>(parseTableFromJson(props.formJson));
  
  /**
   * @function
   * @desc table的操作
   * @param action 
   * @param record 
   */
  const handleTableAction = (action: 'release', record?: any) => {
    if (action === 'release') {
      emit('change', {
        action,
        record
      });
    }
  }

  watch(() => props.value, (val: any) => {
    formDataList.value = cloneDeep(val);
  }, { immediate: true })

  /**
   * @function
   * @desc 点击column列事件
   */
  const handleColumnClick = (columnItem: IFormColumn, options: {
    action: 'sameValue'
    [key: string]: any
  }) => {
    if (options.action === 'sameValue') {
      /** 同值操作 */
      const { prop } = columnItem;
      const [first] = formDataList.value;
      const value = first[prop];
      formDataList.value.forEach(item => {
        item[prop] = value;
      });
    }
  }

  /**
   * @function
   * @desc 获取表单数据
   */
  const onGetFormData = () => {
    return new Promise((resolve) => {
      resolve(cloneDeep(formDataList.value));
    });
  }

  defineExpose({
    'onGetFormData': onGetFormData
  });
</script>
<script lang="ts">
export default { name: "TableFormRender" };
</script>
<style lang="scss" scoped>
@import url("./index.scss");

::v-deep {
  .el-table thead .cell {
    overflow: initial !important;
  }
}

.sameValue {
  cursor: pointer;
  position: absolute;
  right: -7px;
  bottom: -16px;
}

.elHeadCon {
  height: 50px;
  position: relative;

  .sameValue {
    bottom: -4px;
  }
}

.elHeadCommon {
  display: flex;
  flex-direction: column;
  position: relative;
}

.headerCon1 {
  position: absolute;
  left: 0;
  bottom: 0;
}
.headerCon2 {
  position: absolute;
  right: 0;
  top: 0;
}
.headerLine {
  width: 1px;
  height: 180px;
  transform: rotate(-74deg);
  transform-origin: top;
  background-color: #ddd;
}
</style>
  