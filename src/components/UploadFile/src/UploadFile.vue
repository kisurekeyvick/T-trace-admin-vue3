<template>
  <div v-if="!disabled" class="upload-file">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :action="uploadUrl"
      :auto-upload="autoUpload"
      :before-upload="beforeUpload"
      :before-remove="beforeRemove"
      :disabled="disabled"
      :drag="drag"
      :http-request="httpRequest"
      :limit="props.limit"
      :multiple="props.limit > 1"
      :on-error="excelUploadError"
      :on-exceed="handleExceed"
      :on-preview="handlePreview"
      :on-remove="handleRemove"
      :on-success="handleFileSuccess"
      :show-file-list="true"
      class="upload-file-uploader"
      name="file"
    >
      <el-button type="primary">
        <Icon icon="ep:upload-filled" />
        选取文件
      </el-button>
      <template v-if="isShowTip" #tip>
        <div style="font-size: 12px">
          大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b>
        </div>
        <div style="font-size: 12px">
          格式为 <b style="color: #f56c6c">{{ fileType.join('/') }}</b> 的文件
        </div>
      </template>
      <template #file="{ file }">
        <div class="flex items-center upload-file-item">
          <span v-if="!file.editing">{{ file.name }}</span>
          <template v-else>
            <el-input
              v-model="file.editBaseName"
              size="small"
              style="width: 350px"
              @keydown.enter.stop
            />
            <span>.{{ file.extension }}</span>
            <el-button size="small" type="primary" @click="saveEditName(file)">确认</el-button>
            <el-button size="small" @click="cancelEditName(file)">取消</el-button>
          </template>
          <div class="ml-10px">
            <el-link
              :href="host + file.url"
              :underline="false"
              :download="file.name"
              target="_blank"
              type="primary"
            >下载</el-link>
          </div>
          <div class="ml-10px">
            <el-link link type="primary" @click="previewFile(file)">预览</el-link>
          </div>
          <div class="ml-10px">
            <el-button link type="primary" @click="editFileName(file)" v-if="!file.editing">重命名</el-button>
            <el-button link type="danger" @click="handleRemove(file)">删除</el-button>
          </div>
        </div>
      </template>
    </el-upload>
  </div>

  <div v-else class="upload-file">
    <div v-for="(file, idx) in fileList" :key="idx" class="flex items-center file-list-item">
      <span>{{ file.name }}</span>
      <div class="ml-10px">
        <el-link
          :href="host + file.url"
          :underline="false"
          :download="file.name"
          target="_blank"
          type="primary"
        >下载</el-link>
      </div>
      <div class="ml-10px">
        <el-button link type="primary" @click="previewFile(file)">预览</el-button>
      </div>
    </div>
  </div>

  <!-- 自定义 PDF 预览弹层 -->
  <div v-if="pdfPreviewVisible" class="pdf-mask" @click.self="closePdfPreview">
    <div class="pdf-modal">
      <div class="pdf-header">
        <span>文件预览</span>
        <span class="pdf-close" @click="closePdfPreview">&times;</span>
      </div>
      <div ref="pdfWrap" class="pdf-content"></div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import type { UploadInstance, UploadProps, UploadRawFile, UploadUserFile } from 'element-plus'
import { isString } from '@/utils/is'
import { useUpload } from '@/components/UploadFile/src/useUpload'
import { UploadFile } from 'element-plus/es/components/upload/src/upload'
import { ref, nextTick, watch, onUnmounted } from 'vue'

const message = useMessage()
const host = window.location.origin + import.meta.env.VITE_FILE_BUCKET
const emit = defineEmits(['update:modelValue'])

defineOptions({ name: 'BusinessUploadFile' })

const props = defineProps({
  modelValue: propTypes.oneOfType<string | string[]>([String, Array<String>]).isRequired,
  fileType: propTypes.array.def(['doc', 'xls', 'ppt', 'txt', 'pdf']),
  fileSize: propTypes.number.def(5),
  limit: propTypes.number.def(5),
  autoUpload: propTypes.bool.def(true),
  drag: propTypes.bool.def(false),
  isShowTip: propTypes.bool.def(true),
  disabled: propTypes.bool.def(false)
})

const uploadRef = ref<UploadInstance>()
const uploadList = ref<UploadUserFile[]>([])
// Extended file with editing state
interface EditableFile extends UploadUserFile {
  editing: boolean
  editBaseName: string
  extension: string
}
const fileList = ref<EditableFile[]>([])
const uploadNumber = ref(0)
const { uploadUrl, httpRequest } = useUpload()

/** pdf preview */
const pdfPreviewVisible = ref(false)
const pdfWrap = ref<HTMLDivElement>()
let pdfInstance: any = null

// Prevent default remove
const beforeRemove: UploadProps['beforeRemove'] = () => false

// Upload validations
const beforeUpload: UploadProps['beforeUpload'] = file => {
  if (fileList.value.length >= props.limit) {
    message.error(`上传文件数量不能超过${props.limit}个!`)
    return false
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || ''
  if (!props.fileType.includes(ext)) {
    message.error(`请上传${props.fileType.join('/')}格式文件`)
    return false
  }
  if (file.size > props.fileSize * 1024 * 1024) {
    message.error(`文件大小不能超过${props.fileSize}MB`)
    return false
  }
  uploadNumber.value++
  message.success('正在上传，请稍候...')
  return true
}

// On upload success, construct EditableFile
const handleFileSuccess: UploadProps['onSuccess'] = (res, uploadFile) => {
  message.success('上传成功')
  const idx = fileList.value.findIndex(f => f.uid === uploadFile.uid)
  if (idx !== -1) fileList.value.splice(idx, 1)
  uploadList.value.push({ name: uploadFile.name, url: res.data })
  if (uploadList.value.length === uploadNumber.value) {
    const newFiles = uploadList.value.map(f => {
      const dot = f.name.lastIndexOf('.')
      return {
        ...f,
        editing: false,
        editBaseName: f.name.substring(0, dot),
        extension: f.name.substring(dot + 1)
      }
    })
    fileList.value.push(...newFiles)
    uploadList.value = []
    uploadNumber.value = 0
    emitUpdateModelValue()
  }
}

const handleExceed: UploadProps['onExceed'] = () => message.error(`上传文件数量不能超过${props.limit}个!`)
const excelUploadError: UploadProps['onError'] = () => message.error('上传失败，请重试！')
const handleRemove = (file: UploadFile) => {
  const idx = fileList.value.findIndex(f => f.name === file.name)
  if (idx !== -1) {
    fileList.value.splice(idx, 1)
    emitUpdateModelValue()
  }
}

const previewFile = (file: EditableFile) => {
  const url = host + file.url
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'pdf') {
    pdfPreviewVisible.value = false
    nextTick(() => {
      pdfPreviewVisible.value = true
      nextTick(() => {
        if (pdfWrap.value) {
          if (pdfInstance && pdfInstance.destroy) {
            pdfInstance.destroy()
            pdfInstance = null
          }
          // 关键参数：工具栏/缩放/下载/打印/旋转/全屏
          const Pdfh5 = (window as any).Pdfh5
          pdfInstance = new Pdfh5(pdfWrap.value, {
            pdfurl: url,
            toolbar: true,
            download: true,
            print: true,
            rotate: true,
            fullscreen: true,
            zoomEnable: true,
          })
        }
      })
    })
  } else {
    window.open(url, '_blank')
  }
}

const closePdfPreview = () => {
  if (pdfWrap.value) {
    pdfWrap.value.innerHTML = ''  // 保证彻底清除内容
  }
  pdfInstance = null
  pdfPreviewVisible.value = false
}

const handlePreview: UploadProps['onPreview'] = uploadFile => {
  const idx = fileList.value.findIndex(f => f.uid === uploadFile.uid)
  if (idx !== -1) previewFile(fileList.value[idx])
}

// Editing handlers
const editFileName = (file: EditableFile) => file.editing = true
const saveEditName = (file: EditableFile) => {
  file.name = `${file.editBaseName}.${file.extension}`
  file.editing = false
  emitUpdateModelValue()
}
const cancelEditName = (file: EditableFile) => file.editing = false

// Watch modelValue
watch(
  () => props.modelValue,
  val => {
    fileList.value = []
    if (!val) return
    const arr = isString(val) ? val.split(';') : (val as string[])
    arr.forEach(item => {
      let parsedName: string, parsedUrl: string
      try {
        const obj = JSON.parse(item)
        parsedName = obj.name
        parsedUrl = obj.path
      } catch {
        parsedName = item.split('/').pop()!
        parsedUrl = item
      }
      const dot = parsedName.lastIndexOf('.')
      fileList.value.push({
        name: parsedName,
        url: parsedUrl,
        editing: false,
        editBaseName: parsedName.substring(0, dot),
        extension: parsedName.substring(dot + 1)
      })
    })
  },
  { immediate: true, deep: true }
)

const emitUpdateModelValue = () => {
  const out = fileList.value.map(f => JSON.stringify({ path: f.url!, name: f.name }))
  emit('update:modelValue', props.limit === 1 || isString(props.modelValue)
    ? out.join(';')
    : out
  )
}

onUnmounted(closePdfPreview)
</script>

<style lang="scss" scoped>
.upload-file-uploader { margin-bottom: 5px; }
:deep(.el-upload-list__item),
:deep(.el-upload-list__item-enter-active),
:deep(.el-upload-list__item-leave-active) {
  transition: none !important;
  animation: none !important;
}
.upload-file-item { outline: none; }
:deep(.upload-file-list .el-upload-list__item) {
  border: 1px solid #e4e7ed;
  margin-bottom: 10px;
  line-height: 2;
}
.file-list-item {
  padding: 0 12px;
  border: 1px dashed var(--el-border-color-darker);
  border-radius: 8px;
  > span {
    display: inline-block;
    max-width: 400px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.pdf-mask {
  position: fixed; z-index: 9999; left: 0; top: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
}
.pdf-modal {
  background: #fff; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.2);
  min-width: 480px; width: 80vw; height: 90vh; display: flex; flex-direction: column;
}
.pdf-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 24px; border-bottom: 1px solid #f0f0f0; font-size: 16px; font-weight: 500;
}
.pdf-close {
  cursor: pointer; font-size: 24px; font-weight: bold;
}
.pdf-content {
  flex: 1; overflow: auto; padding: 16px;
  height: calc(90vh - 56px);
}
</style>
