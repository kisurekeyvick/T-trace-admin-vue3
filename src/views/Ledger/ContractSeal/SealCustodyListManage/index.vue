<template>
  <div>
    印章保管台账
    序号	印章名称	保管人及保管部门	使用范围	启用日期	使用期限	状态
  </div>
</template>
<script lang="ts" setup>
import { set } from 'lodash-es'
import { useUserStore } from '@/store/modules/user'

defineOptions({ name: 'Home' })

const { t } = useI18n()
const userStore = useUserStore()
const avatar = userStore.getUser.avatar
const username = userStore.getUser.nickname

console.log('userStore.getUser', userStore.getUser)

</script>
