<template>
  <Dialog 
    v-model="dialogVisible" 
    :title="title" 
    width="600"
    @close="cancel()"
  >
    <div id="pointLocationCode">
      <!-- <pre>
        <div v-html="syntaxHighlight(pointLocation)"></div>
      </pre> -->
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

const syntaxHighlight = (json: string) => {
  if (typeof json != 'string') {
    json = JSON.stringify(json, undefined, 2);
  }

  json = json.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
    let cls = 'number';
    
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        cls = 'key';
      } else {
        cls = 'string';
      }
    } else if (/true|false/.test(match)) {
      cls = 'boolean';
    } else if (/null/.test(match)) {
      cls = 'null';
    }

    return '<span class="' + cls + '">' + match + '</span>';
  });
};

/**
 * @function
 * @desc 关闭弹窗
 */
const cancel = () => {
  emit('close');
}

onMounted(() => {
  setTimeout(() => {
    const result = syntaxHighlight(props.pointLocation);
    const ele = document.querySelector('#pointLocationCode');
    ele!.textContent = result;
    // ele!.innerHTML= result;
  }, 1000)
})
</script>
<script lang="ts">
export default { name: 'PointLocationDialog' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>