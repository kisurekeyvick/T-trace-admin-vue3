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
          />
        </template>
        <template v-else-if="FormControlEnum.number === columnItem.type">
          <el-input-number 
            v-model="scope.row[columnItem.prop]" 
            controls-position="right" 
            clearable
          />
        </template>
        <template v-else-if="FormControlEnum.select === columnItem.type">
          <el-select 
            v-model="scope.row[columnItem.prop]"  
            placeholder="请选择" 
            clearable
            :class="columnItem.formControlConfig.class || ''"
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
            :class="columnItem.formControlConfig.class || ''"
            placeholder="请选择"
            clearable
          />
        </template>
        <template v-else-if="FormControlEnum.timePicker === columnItem.type">
          <el-time-picker
            v-model="scope.row[columnItem.prop]"
            placeholder="请选择"
            :class="columnItem.formControlConfig.class || ''"
            clearable
          />
        </template>
      </DefineTemplate>
  
      <el-table
        v-loading="loading"
        :data="formDataList"
        :width="1400"
        border
      >
        <template v-for="(columnItem) in formColumn" :key="columnItem.uuid">
          <template v-if="Array.isArray(columnItem.children) && columnItem.children.length > 0">
            <el-table-column 
              align="left" 
              :min-width="columnItem.minWidth || 150" 
              :label="columnItem.label"
            >
              <template v-for="(child, index) in columnItem.children" :key="index">
                 <el-table-column 
                  align="left" 
                  :min-width="child.minWidth || 150" 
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
              align="left" 
              :min-width="columnItem.minWidth || 150" 
              :label="columnItem.label" 
              :prop="columnItem.prop"
            >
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
  
  const [DefineTemplate, ReuseTemplate] = useReusableTemplate<{ 
    columnItem: IFormColumn; 
    scope: any
  }>();
  
  const loading = ref(false);
  const formDataList = ref<any>(props.value);
  const formColumn = ref<IFormColumn[]>(parseTableFromJson(props.formJson));
  
  /**
   * @function
   * @desc table的操作
   * @param action 
   * @param record 
   */
  const handleTableAction = (action: 'release', record?: any) => {
  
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
  export default { name: "TableForm" };
  </script>
  <style lang="scss">
  @import url("./index.scss");
  </style>
  