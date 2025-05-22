<template>
  <div>
    合同付款申请、审批管理
    
    序号	申请时间	申请内容	申请金额	币种	交易单位	申请人	审批人	审批结果	审批日期
								通过/不通过	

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
