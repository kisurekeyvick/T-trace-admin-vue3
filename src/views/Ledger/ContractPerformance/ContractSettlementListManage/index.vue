<template>
  <div>
    合同结算过程管理
    
    收款记录						
序号	收款日期	收款方式	币种	收款金额	交易单位	合同信息
		银行转账……				合同编号：XXXX、合同名称:XXXXX
						
						
付款记录						
序号	付款日期	付款方式	币种	付款金额	交易单位	合同信息
		银行转账……				合同编号：XXXX、合同名称:XXXXX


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
