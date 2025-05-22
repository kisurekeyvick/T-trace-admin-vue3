<template>
  <div>
    供应商年度资信评估
    
    序号	评估年度	供应商名称	资信等级	评估意见

    如可继续交易/暂停交易/不再交易等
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
