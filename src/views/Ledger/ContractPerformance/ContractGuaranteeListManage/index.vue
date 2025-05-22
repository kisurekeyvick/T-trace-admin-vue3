<template>
  <div>
    合同履约保证信息管理
    
    
    收入性合同履约保证金信息							
序号	合同编号	合同名称	收款单位	币种	应缴纳金额	已缴纳金额	已退还金额
							
							
							
支出性合同履约保证金信息							
序号	合同编号	合同名称	付款单位	币种	应缴纳金额	已缴纳金额	已退还金额
							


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
