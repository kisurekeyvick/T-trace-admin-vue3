<template>
  <div>
    合同遗损
    序号	合同编号	合同名称	原有份数	遗损份数	责任人	遗损发现日期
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
