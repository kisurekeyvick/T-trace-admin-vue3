<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
    class="PointLocationDialog"
  >
    <div class="schema-content">
      <!-- <code>
          <pre class='preId'>
              {{ JSON.stringify(JSON.parse(pointLocation), null, 2) }}
          </pre>
      </code> -->
      <el-descriptions
        title=""
        direction="horizontal"
        :column="1"
        border
      >
        <template v-for="pointItem in pointList" :key="pointItem.uuid">
          <el-descriptions-item 
            :label="pointItem.label" 
            label-align="center">{{ pointItem.content || '-' }}</el-descriptions-item>
        </template>
      </el-descriptions>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
      </div>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
/** 传递的参数 */
const props = defineProps<{
  pointLocation: string
  title: string
}>();

const dialogVisible = ref(true);

/** emit事件 */
const emit = defineEmits(['close']);

const pointList = ref<any[]>([])

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

watch(() => props.pointLocation, (pointLocation) => {
  if (pointLocation) {
    try {
      pointList.value = JSON.parse(pointLocation) || [];
    } catch (error) {
      
    }
  }
}, {immediate: true})

onMounted(() => {
})
</script>
<script lang="ts">
export default { name: 'PointLocationDialog' };
</script>
<style lang="scss">
@import url('./index.scss');
</style>