<template>
  <div>
    合同履约风险监测
    
    序号	合同编号	合同名称	交易单位	应收金额	实收金额	逾期天数
						
						
            序号	合同编号	合同名称	交易单位	应付金额	实付金额	逾期天数
                        
                        
                        
            序号	合同编号	合同名称	交易单位	交付数量	实际交付数量	逾期天数
                        
                        
            序号	合同编号	合同名称	交易单位	收货数量	实际收货数量	逾期天数
            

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
