<template>
    <div class="schema-editor-grid">
        <div class="schema-content">
            <el-input
                v-model="schemaMetaRaw"
                type="textarea"
                :rows="20"
                :spellcheck="false"
                class="schema-editor monospace"
                @input="onSchemaInputChange"
            />
            <div class="mt-3 flex gap-2 items-center">
                <el-button type="primary" @click="generateDataExample">根据结构生成数据示例</el-button>
                <el-button @click="copySchema">复制结构 JSON</el-button>
            </div>
        </div>

        <div class="right">
            <el-tabs type="border-card">
                <el-tab-pane label="JSON 格式预览">
                <el-scrollbar height="360px">
                    <!-- <pre class="hl-pre">{{ formatJsonStr(schemaMetaRaw) }}</pre> -->
                </el-scrollbar>
                </el-tab-pane>

                <el-tab-pane label="数据示例预览">
                <el-scrollbar height="300px">
                    <pre class="hl-pre">{{ dataExamplePretty }}</pre>
                </el-scrollbar>
                <div class="mt-2 flex gap-2">
                    <el-button @click="copyDataExample">复制数据示例</el-button>
                </div>
                </el-tab-pane>

                <el-tab-pane label="Word 模板指引">
                <div class="text-sm">
                    <div class="mb-2">基本信息：</div>
                    <el-table :data="commonTokens" border size="small" style="width:100%">
                    <el-table-column prop="label" label="变量名称" />
                    <el-table-column prop="key" label="字段" />
                    <el-table-column prop="token" label="模板" />
                    <el-table-column label="操作" width="120">
                        <template #default="{ row }">
                        <el-button type="primary" size="small" @click="copyToken(row.token)">复制</el-button>
                        </template>
                    </el-table-column>
                    </el-table>

                    <div class="mt-3 mb-2">数据列表（循2环 <code>{{'#items'}}</code> 变量）：</div>
                    <el-table :data="itemTokens" border size="small" style="width:100%">
                    <el-table-column prop="label" label="变量名称" />
                    <el-table-column prop="key" label="字段" />
                    <el-table-column prop="token" label="模板" />
                    <el-table-column label="操作" width="120">
                        <template #default="{ row }">
                        <el-button type="primary" size="small" @click="copyToken(row.token)">复制</el-button>
                        </template>
                    </el-table-column>
                    </el-table>

                    <div class="mt-2 flex gap-2">
                    <el-button @click="copyWordGuide">复制全部模板变量</el-button>
                    </div>
                </div>
                </el-tab-pane>
            </el-tabs>
        </div>
    </div>
</template>
<script lang="ts" setup>
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'
import json from 'highlight.js/lib/languages/json'
import { getProp } from './config';
import type { Field } from './config';

/** 传递的参数 */
const props = defineProps<{
    value: any
}>();

const message = useMessage()
const emit = defineEmits(['update:modelValue', 'change']);
hljs.registerLanguage('json', json)

const schemaMeta = ref<any>({})
const highlightedSchemaMeta = computed(() => {
  const code = schemaMeta.value ? JSON.stringify(schemaMeta.value, null, 2) : ''
  return hljs.highlight(code, { language: 'json', ignoreIllegals: true }).value || '&nbsp;'
})

watch(() => props.value, (val) => {
  schemaMeta.value = val;
}, { immediate: true })

/** 编辑器同步 */
const cmRef = ref<any>(null)
const isSyncingFromProgram = ref(false)
const schemaMetaRaw = ref<string>('')

const onSchemaInputChange = () => {
  if (isSyncingFromProgram.value) return
  try {
    const parsed = JSON.parse(schemaMetaRaw.value || '{}')
    schemaMeta.value = parsed
  } catch {}
}

watch(
  schemaMeta,
  (val) => {
    if (isSyncingFromProgram.value) return
    isSyncingFromProgram.value = true
    const text = val ? JSON.stringify(val, null, 2) : ''
    schemaMetaRaw.value = text
    emit('update:modelValue', schemaMetaRaw.value);
    nextTick(() => {
      cmRef.value?.setValue?.(text)
      cmRef.value?.refresh?.()
      isSyncingFromProgram.value = false
    })
  },
  { immediate: true }
)

function collectKeys(fields: Field[] = []): Array<{ key: string; type?: string }> {
  const out: Array<{ key: string; type?: string }> = []
  const walk = (arr: Field[]) => {
    for (const f of arr || []) {
      const k = getProp(f)
      if (k) out.push({ key: k, type: f.type })
      if (f.children?.length) walk(f.children)
    }
  }
  walk(fields)
  const seen = new Set<string>()
  return out.filter(({ key }) => (seen.has(key) ? false : (seen.add(key), true)))
}

function demoValue(key: string, t?: string) {
  const k = key.toLowerCase()
  const type = (t || '').toLowerCase()
  if (type.includes('number') || type.includes('int') || type.includes('float')) return '示意数值'
  if (k.includes('time')) return '示意时间'
  if (k.includes('date')) return '示意日期'
  if (k.includes('code')) return '示意编码'
  if (k.includes('name')) return '示意名称'
  if (k.includes('unit')) return '示意单位'
  if (k.includes('result')) return '示意结果'
  return '示意'
}

function buildDemoObject(keys: Array<{ key: string; type?: string }>, idx?: number) {
  const obj: Record<string, any> = {}
  for (const { key, type } of keys) {
    obj[key] = idx ? `${demoValue(key, type)}${idx}` : demoValue(key, type)
  }
  return obj
}

const dataExample = ref<{ common: any; items: any[] }>({ common: {}, items: [] })
const dataExamplePretty = computed(() => {
  const payload = {
    templateCode: schemaMeta.value?.templateCode || 'DEMO_TEMPLATE',
    version: schemaMeta.value?.version || '1.0.0',
    data: dataExample.value
  }
  return JSON.stringify(payload, null, 2)
})

const wordGuide = computed(() => {
  const commonKeys = Object.keys(dataExample.value.common || {})
  const itemKeys = Object.keys((dataExample.value.items?.[0]) || {})
  const commonText = commonKeys.length ? commonKeys.map(k => `{{${k}}}`).join('  ') : '{{yourCommonField}}'
  const itemsText = ['{{#items}}', (itemKeys.length ? itemKeys.map(k => `{{${k}}}`).join('  ') : '{{yourItemField}}'), '{{/items}}'].join('\n')
  return { common: commonText, items: itemsText }
})

/** tokens for table display */
const commonTokens = computed(() => {
  const fields = schemaMeta.value?.meta?.commonFields || [];
  return fields.map(f => ({
    key: getProp(f),
    label: f.label || getProp(f),
    token: `{{${getProp(f)}}}`
  }));
})

const itemTokens = computed(() => {
  const fields = schemaMeta.value?.meta?.itemFields || [];
  return fields.map(f => ({
    key: getProp(f),
    label: f.label || getProp(f),
    token: `{{${getProp(f)}}}`
  }));
})

const copyToken = (text: string) => copy(text)

function generateDataExample() {
  try {
    const parsed = JSON.parse(schemaMetaRaw.value || '{}')
    const meta = parsed?.meta || {}
    const commonKeys = collectKeys(meta.commonFields || [])
    const itemKeys = collectKeys(meta.itemFields || [])
    const common = buildDemoObject(commonKeys)
    const item1 = buildDemoObject(itemKeys, 1)
    const item2 = buildDemoObject(itemKeys, 2)
    dataExample.value = { common, items: [item1, item2] }
    message.success('dataExample 已生成')
  } catch (e: any) {
    message.error('结构 JSON 解析失败：' + (e?.message || ''))
  }
}

/** 复制 */
const copy = async (text: string) => {
  await navigator.clipboard.writeText(text)
  message.success('已复制到剪贴板')
}
const copySchema = () => copy(schemaMetaRaw.value || '{}')
const copyDataExample = () => copy(dataExamplePretty.value)
const copyWordGuide = () => copy(wordGuide.value.common + '\n\n' + wordGuide.value.items)
</script>
<script lang="ts">
export default { name: 'SchemaInput' }
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>