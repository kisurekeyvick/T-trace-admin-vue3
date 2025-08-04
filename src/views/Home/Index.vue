<template>
  <div>
    <!-- <el-card shadow="never">
      <el-skeleton :loading="false" animated>
        <el-row :gutter="16" justify="space-between">
          <el-col :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
            <div class="flex items-center">
              <el-avatar :src="avatar" :size="70" class="mr-16px">
                <img src="@/assets/imgs/avatar.png" alt="" />
              </el-avatar>
              <div>
                <div class="text-20px leading-6">
                  <div class="font-bold">{{ greetingMessage.title }}</div>
                  <div>{{ greetingMessage.time }}</div>
                  <div  class="text-16px leading-6">{{ greetingMessage.week }}</div>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-skeleton>
    </el-card> -->

    <div class="aichart-box">
      <AIWelcome>
        <template #welcome>
          <div class="flex items-center">
            <el-avatar :src="avatar" :size="70" class="mr-16px">
              <img src="@/assets/imgs/avatar.png" alt="" />
            </el-avatar>
            <div>
              <div class="text-20px leading-6">
                <div class="font-bold">{{ greetingMessage.title }}</div>
                <div>{{ greetingMessage.time }}</div>
              </div>
            </div>
          </div>
        </template>
      </AIWelcome>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import dayjs from "dayjs";
import { useUserStore } from "@/store/modules/user";
import { useI18n } from "vue-i18n";
import { formatAvatarUrl } from "@/utils/common";
import { AIWelcome, AIChartCore } from "@/components/AIChart/index";

defineOptions({ name: "Home" });

const { t } = useI18n();
const userStore = useUserStore();
const avatar = formatAvatarUrl(userStore.getUser.avatar);
const username = userStore.getUser.nickname;

/**
 * 根据时间和星期生成诗意欢迎语
 */
function getPoeticGreeting(
  username: string
): { title: string; time: string; week: string } {
  const hour = dayjs().hour();
  const weekday = dayjs().day(); // 周日是0

  let timeTitle = "";
  let timeGreeting = "";

  if (hour >= 0 && hour < 5) {
    timeTitle = `夜深了，${username}`;
    timeGreeting = "愿你卸下风尘，枕一片星光入眠。";
  } else if (hour < 8) {
    timeTitle = `晨光微亮，万物轻醒。${username}`;
    timeGreeting = "愿你眼有微光，心向远方从容出发。";
  } else if (hour < 12) {
    timeTitle = `上午好，${username}`;
    timeGreeting = "顶峰虽远，今日亦须攀登。";
  } else if (hour < 13) {
    timeTitle = `中午好，${username}`;
    timeGreeting = "别忘了好好休息，调养精神。";
  } else if (hour < 18) {
    timeTitle = `下午好，${username}`;
    timeGreeting = "一路耕耘，每步皆有所得。";
  } else if (hour < 20) {
    timeTitle = `暮色低垂，烟火渐起，${username}`;
    timeGreeting = "愿你收获满满，归心安然。";
  } else {
    timeTitle = `月色流淌窗前，星辰洒落心间。${username}`;
    timeGreeting = "感谢今日的努力，愿你夜晚安好。";
  }

  return {
    title: timeTitle,
    time: timeGreeting,
    week: t("workplace.happyDay"),
  };
}

const greetingMessage = computed(() => getPoeticGreeting(username));

console.log("userStore.getUser", userStore.getUser);
</script>
<style lang="scss" scoped>
.aichart-box {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 20px);
  margin-top: 20px;
}
</style>
