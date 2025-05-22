<template>
  <div>
    合同争议纠纷处理过程管理
    
    序号	争议日期	争议单位	合同编号	合同名称	争议内容	争议金额	币种	解决方式	处理状态	处理完毕日期
									处理中/处理完毕	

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
