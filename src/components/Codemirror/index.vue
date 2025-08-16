<template>
  <div class="CodemirrorBox">
    <Codemirror
      ref="cmRef"
      v-model="value"
      :options="mergedOptions"
      :placeholder="placeholder"
      :height="height"
      @change="onChange"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick, watch } from "vue"
import Codemirror from "codemirror-editor-vue3"

import "codemirror/lib/codemirror.css"
import "codemirror/addon/display/placeholder.js"
import "codemirror/mode/javascript/javascript.js"
import "codemirror/theme/dracula.css"

const cmRef = ref<any>(null)

onMounted(() => {
  nextTick(() => {
    cmRef.value?.refresh?.()
    setTimeout(() => cmRef.value?.refresh?.(), 100)
  })
})

const props = defineProps<{
  modelValue: string
  options?: any
  placeholder?: string
  height?: number | string
}>()

const emit = defineEmits(["update:modelValue", "change"])

const defaultOptions = {
  mode: "application/json",
  theme: "dracula",
  lineNumbers: true,
  tabSize: 2,
  indentUnit: 2,
  lineWrapping: true,
}

const mergedOptions = computed(() => ({
  ...defaultOptions,
  ...(props.options || {}),
}))

const value = computed({
  get: () => props.modelValue ?? "",
  set: (val: string) => emit("update:modelValue", val),
})

const onChange = (val: string) => {
  emit("change", val)
}

watch(
  () => props.modelValue,
  (next) => {
    const cur = cmRef.value?.getValue?.() ?? ""
    const target = next ?? ""
    if (target !== cur) {
      cmRef.value?.setValue?.(target)
      cmRef.value?.refresh?.()
    }
  },
  { immediate: true }
)

function refresh() {
  cmRef.value?.refresh?.()
}
function setValue(text: string) {
  cmRef.value?.setValue?.(text ?? "")
  cmRef.value?.refresh?.()
}
function getValue() {
  return cmRef.value?.getValue?.()
}

defineExpose({ refresh, setValue, getValue })
</script>

<script lang="ts">
export default { name: "VueCodemirror" }
</script>

<style scoped>
.CodemirrorBox .CodeMirror {
  height: 100%;
  font-family: monospace;
}
.CodemirrorBox .CodeMirror-gutters {
  background: #282a36;
  border-right: 1px solid #444;
  min-width: 40px !important;
  z-index: 3;
}
.CodemirrorBox .CodeMirror-linenumber {
  color: #999;
  padding: 0 6px;
}
.CodemirrorBox .CodeMirror-lines {
  padding-left: 4px;
}
</style>
