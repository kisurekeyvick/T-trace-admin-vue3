<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
    class="PointLocationDialog"
  >
    <div class="schema-content">
      <code>
          <pre class='preId'>
              {{ JSON.stringify(JSON.parse(pointLocation), null, 2) }}
          </pre>
      </code>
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

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

onMounted(() => {
})
</script>
<script lang="ts">
export default { name: 'PointLocationDialog' };
</script>
<style lang="scss">
@import './index.scss';
</style>