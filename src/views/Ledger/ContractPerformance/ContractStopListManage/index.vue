<template>
  <div>
    合同终止信息管理
    
    收入性合同							
序号	合同编号	合同名称	交易单位	履约期限	终止日期	实际履约期限	经办人
							
							
							
支出性合同							
序号	合同编号	合同名称	交易单位	履约期限	终止日期	实际履约期限	经办人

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
