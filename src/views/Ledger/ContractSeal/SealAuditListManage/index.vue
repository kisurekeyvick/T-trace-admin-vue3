<template>
  <div>
    合同用印申请、审批
    序号	申请日期	用印日期	用印文件名称	用印类型	是否外出用印	用印地点	申请人	审批人	审批结果	审批日期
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
