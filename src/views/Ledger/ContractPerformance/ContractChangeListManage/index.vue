<template>
  <div>
    合同变更信息管理
    
    收入性合同变更台账								
序号	申请日期	合同编号	合同名称	变更协议编号	变更内容	发起方	审批状态	签署状态
01	2025/1/24	Q/BXHGHT01-00639-2024	《浙江新安化工集团股份有限公司建德热电厂自行委托检测合同》	Q/BXHGHT01-00639-2024-1	更改合同金额和履行期限	浙江新安化工集团股份有限公司	已通过	双方已签署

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
