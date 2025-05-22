<template>
  <div>
    合同销毁
    序号	销毁日期	合同编号	合同名称	销毁原因	销毁方式	经办人	审批人

    销毁方式：粉碎、焚烧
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
