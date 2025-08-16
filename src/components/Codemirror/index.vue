<template>
    <div class="CodemirrorBox">
        <Codemirror
            v-model="value"
            :options="options"
            border
            placeholder="请输入模版代码"
            :height="500"
            @change="templateJsonChange"
        />
    </div>
</template>
<script lang="ts" setup>
import Codemirror from "codemirror-editor-vue3";
// placeholder
// import "codemirror/addon/display/placeholder.js";
// // language
// import "codemirror/mode/javascript/javascript.js";
// // placeholder
// import "codemirror/addon/display/placeholder.js";
// theme
// import "codemirror/theme/dracula.css";

/** 传递的参数 */
const props = defineProps<{
    modelValue: any
    options: any
}>();

  /** emit事件 */
const emit = defineEmits(['update:modelValue', 'change']);

const value = computed({
  get: () => {
    return props.modelValue
  },
  set: (val: string) => {
    emit('update:modelValue', val)
  }
})

const templateJsonChange = (e: any) => {
    emit('change', e);
}
</script>
<script lang="ts">
  export default { name: 'VueCodemirror' };
</script>