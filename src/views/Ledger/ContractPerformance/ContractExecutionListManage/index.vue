<template>
  <div>
    合同履约信息管理
    
    序号	合同编号	合同名称	签订日期	交易单位	合同金额	币种	履约期限	履约率	履约状态
							XXXX-XXXX	XX%	待履约/履约中/已完成/已撤销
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
