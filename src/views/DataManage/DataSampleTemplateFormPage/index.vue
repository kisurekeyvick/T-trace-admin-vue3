<template>
  <div class="DataSampleTemplateForm" v-loading="loading">
    <p class="DataSampleTemplateForm-title">{{ title }}</p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <div class="baseDetailForm">
          <el-form
            ref="formRef"
            :model="formData"
            :rules="formRule"
            :disabled="disable"
            :label-width="125"
          >
            <el-row :gutter="24">
              <el-col :span="24">
                <el-form-item label="模版名称:" prop="name">
                  <el-input v-model="formData.name" class="!w-350px" clearable placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="模版类型:" prop="sampleTypeId">
                  <el-tree-select
                    v-model="formData.sampleTypeId"
                    :data="sampleTypeOptions"
                    check-strictly
                    clearable
                    filterable
                    :render-after-expand="false"
                    class="!w-350px"
                    style="{width: '350px'}"
                  />
                </el-form-item>
              </el-col>
              <template v-if="actionRef === 'edit' || actionRef === 'add'">
                <el-col :span="24">
                  <el-form-item label="是否全局模版:" prop="global">
                    <el-switch v-model="formData.global" inline-prompt active-text="是" inactive-text="否" />
                  </el-form-item>
                </el-col>
              </template>
              <el-col :span="24">
                <el-form-item label="模板文件:" prop="filePath">
                  <el-upload
                    :action="uploadUrl"
                    :http-request="httpRequest"
                    :show-file-list="false"
                    :on-success="handleUploadSuccess"
                  >
                    <el-button type="primary">上传文件</el-button>
                  </el-upload>
                  <span v-if="formData.filePath" class="ml-2">{{ formData.filePath }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="表单路径:" prop="componentPath">
                  <el-select 
                    v-model="formData.componentPath" 
                    filterable
                    clearable class="!w-350px" 
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="dict in getTemplateMapOptions()"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.value"
                    />
                  </el-select>
                  <!-- <el-input v-model="formData.componentPath" class="!w-350px" clearable placeholder="请输入" /> -->
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="备注:" prop="remark">
                  <el-input :rows="5" type="textarea" v-model="formData.remark" placeholder="请输入备注" clearable />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>

          <template v-if="factorMethodChooseProps.show">
            <ChooseFactorMethodDialog
              :title="factorMethodChooseProps.title"
              :choosedFactor="factorMethodChooseProps.choosedFactor"
              :multiple="true"
              :range="{ min: 1, max: Infinity }"
              @close="handleFactorMethodAction('close')"
              @complete="handleCompleteFactorMethodChoose"
            />
          </template>
        </div>
      </el-tab-pane>

      <el-tab-pane label="结构信息" name="schemaMeta">
        <div class="schema-editor-grid">
          <div class="schema-content">
            <el-input
              v-model="schemaMetaRaw"
              type="textarea"
              :rows="20"
              :spellcheck="false"
              class="schema-editor monospace"
              :disabled="actionRef === 'view'"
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

                  <div class="mt-3 mb-2">数据列表（循环 <code>{{'#items'}}</code> 变量）：</div>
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
      </el-tab-pane>

      <el-tab-pane label="模版预览" name="templatePreview">
        <template v-if="activeTab === 'templatePreview'">
          <TemplateRender 
            :value="{}"
            :activeTemplate="{ 
              componentPath: formData.componentPath,
              schemaMeta: schemaMetaRaw
            }"
            :canRelease="true"
          />
        </template>
      </el-tab-pane>
    </el-tabs>

    <div class="footer">
      <el-button :class="[ disable ? 'big-btn' : '' ]" @click="handleCancel">{{ disable ? '返回' : '取消' }}</el-button>
      <template v-if="actionRef !== 'view'">
        <el-button type="primary" class="big-btn" @click="handleSave()">保存</el-button>
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { getTemplateMapOptions } from '@/views/DataManage/DataSampleTemplatePrefabricate/index';
import TemplateRender from '@/views/DataManage/DataSampleTemplatePrefabricate/TemplateRender/index.vue';
import * as apis from '@/api/data/dataSampleTemplate/index'
import { useRouter } from 'vue-router'
import * as SampleTypeApis from '@/api/data/sampleType/index'
import ChooseFactorMethodDialog from '@/views/DataManage/FactorMethodListManage/components/ChooseFactorMethodDialog/index.vue'
import { formatSampleTypeTree, flatSampleTypeTree } from '@/views/DataManage/SampleTypeListManage/config'
import { type FormInstance, type FormRules } from 'element-plus'
import { buildTitle, getInitFormData, getFormRule } from './config'
import type { IFormData, IOptions } from './config'
import { cloneDeep, pick } from 'lodash-es'
import { useUpload } from '@/components/UploadFile/src/useUpload'
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'
import json from 'highlight.js/lib/languages/json'

const message = useMessage()
const router = useRouter()
hljs.registerLanguage('json', json)
const formIdRef = ref<string>('')
const { uploadUrl, httpRequest } = useUpload('form-template', (file) => {
  const ext = file.name.substring(file.name.lastIndexOf('.'))
   if (formIdRef.value) {
    return `${formIdRef.value}${ext}`
  }
  return null;
})

const schemaMeta = ref<any>({})
const highlightedSchemaMeta = computed(() => {
  const code = schemaMeta.value ? JSON.stringify(schemaMeta.value, null, 2) : ''
  return hljs.highlight(code, { language: 'json', ignoreIllegals: true }).value || '&nbsp;'
})
const handleUploadSuccess = (res: any) => {
  if (res.code === 0) {
    formData.filePath = res.data
    message.success('上传成功')
  }
}

const activeTab = ref('baseDetail')
const sampleTypeOptions = ref<IOptions>([])
const flatSampleTypeOptions = ref<IOptions>([])

const actionRef = ref<'add' | 'edit' | 'view'>('add')

const title = ref<string>('')
const disable = ref<boolean>(true)
const formRef = ref<FormInstance>()
const formData = reactive<IFormData>(getInitFormData())
const formRule = reactive<FormRules<any>>(getFormRule())
const loading = ref<boolean>(false)

const factorMethodInfo = ref<any[]>([])
const factorMethodChooseProps = ref<{ show: boolean; title: string; choosedFactor: any }>({
  show: false,
  title: '',
  choosedFactor: null
})

const handleCancel = () => {
  history.go(-1)
}
const handleFactorMethodAction = (action: 'clear' | 'choose' | 'close', index?: number) => {
  if (action === 'clear') {
    factorMethodInfo.value.splice(index!, 1)
  } else if (action === 'choose') {
    factorMethodChooseProps.value = {
      show: true,
      title: '选择方法因子',
      choosedFactor: cloneDeep(factorMethodInfo.value)
    }
  } else if (action === 'close') {
    factorMethodChooseProps.value.show = false
  }
}
const handleCompleteFactorMethodChoose = (choosedFactorMethod: any[]) => {
  handleFactorMethodAction('close')
  if (choosedFactorMethod.length > 0) {
    factorMethodInfo.value = cloneDeep(choosedFactorMethod).map(item => {
      const { detectionFactor, id } = item
      return { id, detectionName: detectionFactor['detectionName'] }
    })
  }
}

//////////////////////////////////////////////////////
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
    nextTick(() => {
      cmRef.value?.setValue?.(text)
      cmRef.value?.refresh?.()
      isSyncingFromProgram.value = false
    })
  },
  { immediate: true }
)

/** 按结构生成“示意”数据 */
type Field = {
  label: string
  prop?: string
  props?: string
  type?: string
  children?: Field[]
}
const getProp = (f: Field) => (f.prop ?? f.props ?? '').trim()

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
//////////////////////////////////////////////////////



/** 加载详情与基础数据 */
const laodDetail = () => {
  // re-read query in case route query is only available after refresh
  const { query } = router.currentRoute.value
  const { action, formId } = query as any
  // if formId present in query but not set yet, update refs
  if (formId && !formIdRef.value) formIdRef.value = formId
  if (action && actionRef.value === 'add') actionRef.value = action

  if (actionRef.value !== 'add' && formIdRef.value) {
    apis.getSampleTemplateDetail({ id: formIdRef.value }).then(res => {
      Object.assign(formData, { ...pick(res, ['name', 'sampleTypeId', 'global', 'remark', 'filePath', 'componentPath']) })
      const parsedSchema = res.schemaMeta ? (typeof res.schemaMeta === 'string' ? JSON.parse(res.schemaMeta) : res.schemaMeta) : {}
      isSyncingFromProgram.value = true
      schemaMeta.value = parsedSchema
      const text = JSON.stringify(parsedSchema, null, 2)
      // set raw text so v-model delivers value when codemirror mounts
      schemaMetaRaw.value = text
      nextTick(() => {
        // if codemirror component instance is ready, push text into it
        cmRef.value?.setValue?.(text)
        cmRef.value?.refresh?.()
        isSyncingFromProgram.value = false
      })
      factorMethodInfo.value = (res.productDetections || []).map(item => ({ ...item }))
    })
  }
}
const updateQueryParamsByRouter = () => {
  const { query } = router.currentRoute.value
  const { action, formId } = query as any
  formIdRef.value = formId || ''
  actionRef.value = action || 'add'
  disable.value = ['view'].includes(actionRef.value)
}
const updateQueryParams = () => {
  updateQueryParamsByRouter()
  title.value = buildTitle(actionRef.value)
}
const loadDictData = () => {
  const sampleTypePayload = { pageNo: 1, pageSize: -1 }
  return new Promise((resolve) => {
    Promise.all([SampleTypeApis.getSampleTypeList(sampleTypePayload)]).then(res => {
      const [sampleTypeRes] = res
      sampleTypeOptions.value = formatSampleTypeTree(sampleTypeRes.list)
      flatSampleTypeOptions.value = flatSampleTypeTree(sampleTypeRes.list)
      resolve('')
    })
  })
}

/** 保存 */
const handleSave = async () => {
  formRef.value?.validate().then(() => {
    const target = flatSampleTypeOptions.value.find(item => item.value === formData.sampleTypeId)
    const payload = {
      ...formData,
      ...(target && { sampleTypeName: target.label }),
      schemaMeta: schemaMetaRaw.value || '{}',
      global: formData.global, // 添加 global 字段到保存的 payload
    }
    loading.value = true
    const useApi = actionRef.value === 'add' ? apis.createSampleTemplate(payload) : apis.updateSampleTemplate({ ...payload, id: Number(formIdRef.value) })
    useApi.then((res) => {
      if (res) {
        message.success('保存成功')
        handleCancel()
      }
    }).finally(() => {
      loading.value = false
    })
  })
}

onMounted(() => {
  updateQueryParams()
  loadDictData()
  laodDetail()
})

// Ensure params and detail load if route query becomes available later (page refresh/live navigation)
watch(
  () => router.currentRoute.value.fullPath,
  () => {
    updateQueryParams()
    laodDetail()
  },
  { immediate: false }
)
</script>
<script lang="ts">
export default { name: 'DataSampleTemplateFormPage' }
</script>

<style lang="scss" scoped>
@import url('./index.scss');

.schema-editor {
  font-family: Menlo, Monaco, 'Courier New', monospace !important;
  font-size: 14px;
  line-height: 1.5;

  :deep(.el-textarea__inner) {
    font-family: inherit;
    padding: 12px;
  }
}

.schema-content {
  padding: 12px;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}
</style>
