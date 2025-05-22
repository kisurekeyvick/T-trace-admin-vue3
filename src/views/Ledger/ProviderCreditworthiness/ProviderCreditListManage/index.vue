<template>
  <div>
    供应商信用信息档案
    序号	供应商名称	统一社会信用代码	通讯地址	联系人	联系方式	历史交易完成次数	争议次数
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
