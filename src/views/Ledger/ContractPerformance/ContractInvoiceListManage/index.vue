<template>
  <div>
    合同发票信息管理
    
    
    开票登记											
											
序号	开票日期	发票类型	开票单位	发票号码	价税合计	币种	开票性质	发票状态	关联合同	开票人	物流信息
		增值税专用发票/电子普通发票					已收款后开票/先开票后收款	正常/作废	合同编号：XXXX、合同名称:XXXXX		
											
											
											
收票登记											
											
序号	收票日期	发票类型	收票单位	发票号码	价税合计	币种	开票性质	发票状态	关联合同	收票人	物流信息
		增值税专用发票/电子普通发票					已支付后收票/先收票后支付	正常/作废	合同编号：XXXX、合同名称:XXXXX		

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
