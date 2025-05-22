<template>
  <div>
    商账催收记录
    
    序号	合同编号	合同名称	客户名称	催收金额	催收方式	联系人	联系方式


    催收方式: 短信催收/邮件催收/函件催收...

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
