<template>
  <div>
    供应商商账管理
    序号	客户名称	合同份数	币种	应付金额	已付金额	逾期应付	逾期账龄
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
