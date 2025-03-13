<template>
  <div class="RightPanelFormItem">
    <el-collapse v-model="activeName" accordion>
      <el-collapse-item title="选择分类" name="1">
        <div class="categoryBox" v-loading="loading">
          <el-input v-model="filterText" placeholder="请输入关键词" />

          <div class="categoryBox-treeList">
            <el-tree
              ref="treeRef"
              class="filter-tree"
              :data="treeData"
              :props="{
                children: 'children',
                label: 'label',
              }"
              show-checkbox
              node-key="id"
              default-expand-all
              check-strictly
              :filter-node-method="filterNode"
              @check="handleCheckChange"
            />
          </div>

          <div class="footer">
              <el-button type="primary" @click="handleComplete">提交配置</el-button>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>
<script lang="ts" setup>
import { computed } from 'vue'
import * as sampleApis from '@/api/data/sampleType/index';
import type { IChangePayload } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { payloadActionEnum } from '@/views/PriceQuote/PriceCalculator/components/LeftForm/config';
import { ElTree } from 'element-plus';
import { formatSampleTypeList } from './config';
import type { ISampleTreeItem } from './config';
import { cloneDeep } from 'lodash-es';

/** 传递的参数 */
const props = defineProps<{
  showPanelName: string
  panelData: any
}>();

/** emit事件 */
const emit = defineEmits(['change']);

const loading = ref(true);

const activeName = ref<string>('');
/** tree数据 */
const treeData = ref<ISampleTreeItem[]>([]);
/** 关键词过滤 */
const filterText = ref('');
/** tree节点 */
const treeRef = ref<InstanceType<typeof ElTree>>();
/** 当前选中的节点 */
const selectTree = ref<any>(null);

watch(filterText, (val) => {
  treeRef.value!.filter(val)
})

const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.name.includes(value)
}

watch(() => props.panelData, (panelData: any) => {
  if (panelData) {
    if (panelData?.data?.category) {
      const { id } = panelData?.data?.category;
      selectTree.value = cloneDeep(panelData?.data?.category);
      treeRef?.value?.setCheckedKeys([id], false); 
    } else {
      treeRef?.value?.setCheckedKeys([], false);
    }
  }
}, { immediate: true });

/**
 * @function
 * @desc tree复选框选择
 */
const handleCheckChange = (node, checked, indeterminate) => {
  if (selectTree.value) {
    treeRef?.value?.setCheckedKeys([node.id]);
    treeRef?.value?.setCheckedNodes([node]);
  }

  selectTree.value = node;
}

/**
 * @function
 * @desc 记载样品树
 * TODO：需要基于类别展示
 */
const loadSampleTree = () => {
  loading.value = true;

  const payload = {
    pageNo: 1,
    pageSize: -1
  };

  sampleApis.getSampleTypeList(payload).then(res => {
    if (Array.isArray(res.list)) {
      treeData.value = formatSampleTypeList(res.list);
    }

    loading.value = false;
  }).catch(() => {
    loading.value = false;
  });
}

/**
 * @function
 * @desc 完成编辑
 */
const handleComplete = () => {
  const payload: IChangePayload = {
    action: payloadActionEnum.rightPanelCategoryUpdate,
    payload: {
      value: cloneDeep(selectTree.value)
    }
  };
  
  emit('change', payload);
}

/** 初始化 **/
onMounted(() => {
  loadSampleTree()
})
</script>
<script lang="ts">
export default { name: 'RightPanelCategoryForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>