<template>
  <div>
    合同签订及评审过程管理
    序号	发起日期	申请内容	合同类型	交易单位	签订金额	币种	申请人	审批人	审批结果	审批日期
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
