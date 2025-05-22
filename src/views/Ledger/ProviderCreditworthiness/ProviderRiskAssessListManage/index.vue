<template>
  <div>
    供应商风险评估级及分类处置
    
    序号	供应商名称	交易风险等级	处置措施

    高/中/低	"低风险：简化采购流程/扩大采购份额/...
中风险：加强监控/签订补充协议/...
高风险：停止新业务/协商解决方案/..."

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
