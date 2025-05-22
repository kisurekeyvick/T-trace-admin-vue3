<template>
  <div>
    合同撤销信息管理
    
    收入性合同撤销台账								
序号	合同编号	合同名称	撤销日期	申请单位	撤销协议编号	撤销原因	审批时间	签署状态


    支出性合同撤销台账								
序号	合同编号	合同名称	撤销日期	申请单位	撤销协议编号	撤销原因	审批时间	签署状态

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
