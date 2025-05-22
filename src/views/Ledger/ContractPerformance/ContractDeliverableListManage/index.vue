<template>
  <div>
    合同标的物交付信息管理
    
    序号	产品/服务名称	实际交付日期	产品/服务型号属性	数量	单位	金额	币种	经办人	交易单位	交易单位经办人及联系方式	物流信息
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
