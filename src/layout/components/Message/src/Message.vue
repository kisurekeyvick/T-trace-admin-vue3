<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import * as NotifyMessageApi from '@/api/system/notify/message'
import { Link } from '@element-plus/icons-vue';

defineOptions({ name: 'Message' })

const { push } = useRouter()
const popoverVisible = ref(false)
const popoverRef = ref()

const activeName = ref('notice')
const unreadCount = ref(0) // 未读消息数量
const list = ref<any[]>([]) // 消息列表

// 获得消息列表
const getList = async () => {
  list.value = await NotifyMessageApi.getUnreadNotifyMessageList()
  // 强制设置 unreadCount 为 0，避免小红点因为轮询太慢，不消除
  unreadCount.value = 0
}

// 获得未读消息数
const getUnreadCount = async () => {
  NotifyMessageApi.getUnreadNotifyMessageCount().then((data) => {
    unreadCount.value = data
  })
}

// 跳转我的站内信
const goMyList = () => {
  popoverVisible.value = false  // 关闭弹窗
  push({
    name: 'MyNotifyMessage'
  })
}

/**
 * @function
 * @desc 判断是否为跳转链接
 */
const contentIsUrl = (item: any) => {
  try {
    const url = item.templateContent;
    const pattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
    return pattern.test(url);
  } catch (e) {
    return false;
  }
}

const skipPage = (item: any) => {

}

// ========== 初始化 =========
onMounted(() => {
  // 首次加载小红点
  getUnreadCount()
  // 轮询刷新小红点
  setInterval(
    () => {
      getUnreadCount()
    },
    1000 * 60 * 2
  )
})
</script>
<template>
  <div class="message">
    <ElPopover ref="popoverRef" v-model:visible="popoverVisible" :width="500" placement="bottom" trigger="click">
      <template #reference>
        <ElBadge :is-dot="unreadCount > 0" class="item">
          <Icon :size="18" class="cursor-pointer" icon="ep:bell" @click="getList" />
        </ElBadge>
      </template>
      <ElTabs v-model="activeName">
        <ElTabPane label="消息中心" name="notice">
          <el-scrollbar class="message-list">
            <template v-for="item in list" :key="item.id">
              <div class="message-item">
                <img alt="" class="message-icon" src="@/assets/imgs/avatar.png" />
                <div class="message-content">
                  <span class="message-title">
                    {{ item.templateNickname }}：{{ item.templateContent }}
                  </span>
                  <div class="message-bottom">
                    <span class="message-date">
                      {{ formatDate(item.createTime) }}
                    </span>
                    <div>
                      <el-button type="primary" link size="small" @click="goMyList">
                        <el-icon class="mr-5px">
                          <Link />
                        </el-icon>
                        点击查看
                      </el-button>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </el-scrollbar>
        </ElTabPane>
      </ElTabs>
      <!-- 更多 -->
      <div style="margin-top: 10px; text-align: right">
        <XButton preIcon="ep:view" title="消息中心" type="primary" @click="goMyList" />
      </div>
    </ElPopover>
  </div>
</template>
<style lang="scss" scoped>
.message-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 260px;
  line-height: 45px;
}

.message-list {
  display: flex;
  height: 400px;
  flex-direction: column;

  .message-item {
    display: flex;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid var(--el-border-color-light);

    &:last-child {
      border: none;
    }

    .message-icon {
      width: 40px;
      height: 40px;
      margin: 0 20px 0 5px;
    }

    .message-content {
      display: flex;
      flex-direction: column;

      .message-title {
        margin-bottom: 5px;
      }

      .message-date,
      .message-link {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }

      .message-link {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding-right: 12px;
      }

      .message-bottom {
        display: grid;
        grid-template-columns: 180px 1fr;
        align-items: center;
      }
    }
  }
}
</style>
