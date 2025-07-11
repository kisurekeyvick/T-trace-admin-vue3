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
              v-model="file.editName"
              size="small"
              style="width: 420px"
              @keydown.enter.stop
            />
            <el-button size="small" type="primary" @click="saveEditName(file)">确认</el-button>
            <el-button size="small" @click="cancelEditName(file)">取消</el-button>
          </template>
          <div class="ml-10px">
            <el-link
              :href="host + file.url"
              :underline="false"
              :download="file.name || (file.url ? file.url.split('/').pop() : '下载文件')"
              target="_blank"
              type="primary"
            >下载</el-link>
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
          :download="file.name || (file.url ? file.url.split('/').pop() : '下载文件')"
          target="_blank"
          type="primary"
        >下载</el-link>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import type { UploadInstance, UploadProps, UploadRawFile, UploadUserFile } from 'element-plus'
import { isString } from '@/utils/is'
import { useUpload } from '@/components/UploadFile/src/useUpload'
import { UploadFile } from 'element-plus/es/components/upload/src/upload'

const message = useMessage()
const host = window.location.origin + import.meta.env.VITE_FILE_BUCKET
const emit = defineEmits(['update:modelValue'])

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
const fileList = ref<UploadUserFile[]>([])
const uploadNumber = ref(0)
const { uploadUrl, httpRequest } = useUpload()

// 阻止 delete/backspace 删除（默认删除被 cancel）
const beforeRemove: UploadProps['beforeRemove'] = () => false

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

const handleFileSuccess: UploadProps['onSuccess'] = (res, uploadFile) => {
  message.success('上传成功')
  const idx = fileList.value.findIndex(item => item.uid === uploadFile.uid)
  fileList.value.splice(idx, 1)
  uploadList.value.push({ name: uploadFile.name, url: res.data })
  if (uploadList.value.length === uploadNumber.value) {
    fileList.value = [...fileList.value, ...uploadList.value]
    uploadList.value = []
    uploadNumber.value = 0
    emitUpdateModelValue()
  }
}

const handleExceed: UploadProps['onExceed'] = () => message.error(`上传文件数量不能超过${props.limit}个!`)
const excelUploadError: UploadProps['onError'] = () => message.error('上传失败，请重试！')
const handleRemove = (file: UploadFile) => {
  const idx = fileList.value.findIndex(f => f.name === file.name)
  if (idx > -1) {
    fileList.value.splice(idx, 1)
    emitUpdateModelValue()
  }
}
const handlePreview: UploadProps['onPreview'] = uploadFile => console.log(uploadFile)

const editFileName = (file: any) => {
  file.editing = true
  file.editName = file.name
}
const saveEditName = (file: any) => {
  if (file.editName && file.editName !== file.name) {
    file.name = file.editName
    emitUpdateModelValue()
  }
  file.editing = false
}
const cancelEditName = (file: any) => file.editing = false

watch(
  () => props.modelValue,
  val => {
    fileList.value = []
    if (!val) return
    const arr = isString(val) ? val.split(';') : (val as string[])
    arr.forEach(item => {
      try {
        const obj = JSON.parse(item)
        fileList.value.push({ name: obj.name, url: obj.path })
      } catch {
        fileList.value.push({ name: item.split('/').pop()!, url: item })
      }
    })
  },
  { immediate: true, deep: true }
)

const emitUpdateModelValue = () => {
  let out = fileList.value.map(f => JSON.stringify({ path: f.url!, name: f.name }))
  if (props.limit === 1 || isString(props.modelValue)) out = (out as string[]).join(';')
  emit('update:modelValue', out)
}
</script>

<script lang="ts">
export default { name: 'BusinessUploadFile' }
</script>

<style lang="scss" scoped>
.upload-file-uploader { margin-bottom: 5px; }

/* 去除动画 */
:deep(:deep(.el-upload-list__item),
  :deep(.el-upload-list__item-enter-active),
  :deep(.el-upload-list__item-leave-active)) {
  transition: none !important;
  animation: none !important;
}

.upload-file-item { outline: none; }
:deep(.upload-file-list .el-upload-list__item) {
  position: relative;
  margin-bottom: 10px;
  line-height: 2;
  border: 1px solid #e4e7ed;
}

:deep(.el-upload-list__item-file-name) { max-width: 250px; }
:deep(.upload-file-list .ele-upload-list__item-content) {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
:deep(.ele-upload-list__item-content-action .el-link) { margin-right: 10px; }

.file-list-item {
  padding: 0 12px;
  border: 1px dashed var(--el-border-color-darker);
  border-radius: 8px;
  & > span {
    display: inline-block;
    max-width: 400px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
