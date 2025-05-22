<template>
  <div>
    合同解除信息管理
    
    支出性合同解除台账										
序号	申请日期	申请单位	合同编号	合同名称	合同价款	解除原因	解除日期	解除协议编号	违约金额	经办人
01	2023/6/21	杭州尚贤环境工程有限公司	TLJC-XZ-2023005	技术服务合同（环评技术服务）	￥20,000.00 	双方协商	2023/6/21	TLJC-XZ-2023005-1	0	蒋婷婷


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
