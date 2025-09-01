<template>
    <Dialog v-model="dialogVisible" :title="title">
        <el-form
            ref="formRef"
            v-loading="formLoading"
            :model="formData"
            :rules="formRules"
            label-width="0px"
        >
            <el-row>
                <el-col :span="24">
                    <el-form-item label="">
                        <SignaturePad 
                            v-model="formData.signaturePicture"
                        />
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>

        <template #footer>
            <el-button @click="dialogVisible = false">取 消</el-button>
            <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
        </template>
    </Dialog>
</template>
<script lang="ts" setup>
import { FormRules } from 'element-plus';
import SignaturePad from '@/components/SignaturePad/index.vue';
import { getUserProfile } from '@/api/system/user/profile';

const message = useMessage();
const emit = defineEmits(['complete']);

const formLoading = ref(false);
const dialogVisible = ref(true);

/** 传递的参数 */
const props = defineProps<{
    title: string
}>();

const formRef = ref();
const formData = ref({
  signaturePicture: ''
});
const formRules = reactive<FormRules>({
    signaturePicture: [{ required: true, message: '用户密码不能为空', trigger: 'blur' }],
});

/**
 * @function
 * @desc 表单提交
 */
const submitForm = async () => {
    const valid = await formRef.value.validate();
    if (!valid) {
        return;
    }

    /** TODO: 接口调用 */
    emit('complete');
}

/**
 * @function
 * @desc 初始化表单数据
 */
const initFormData = () => {
    formLoading.value = true;
    getUserProfile().then(res => {
        if (res) {
            formData.value.signaturePicture = res.signaturePicture
        }
    }).finally(() => {
        formLoading.value = false;
    });
}

onMounted(() => {
    initFormData();
});
</script>
<script lang="ts">
export default { name: 'SignSample' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>