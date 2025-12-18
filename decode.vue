<template>
  <div class="content_box">
    <div class="wrapper">
      <div class="news-detail-title">
        {{ title }}
      </div>
      <div class="news-detail-content">
        <VideoPlayer
          v-if="videoID"
          :videoId="videoID"
          style="width: 100%; height: 500px"
        />
      </div>
    </div>
  </div>
</template>
<script setup>
import { getVideoInfo } from './index.js'
import VideoPlayer from '@/components/DecodeVideo/index.vue'

const route = useRoute()
const title = ref('')
const videoID = ref('')

const getVideoData = (id) => {
  getVideoInfo(id).then((res) => {
    title.value = res.data.title
    videoID.value = res.data.videoId
  })
}

onMounted(() => {
  // 新版解码
  getVideoData(route.query.id)
})
</script>

<style lang="scss" scoped>
.content_box {
  width: 100%;
  height: 100%;
  background: #f1f4f9;
  padding: 20px 0px;
  box-sizing: border-box;

  .wrapper {
    background-color: #fff;
    padding: 20px;
    box-sizing: border-box;

    .news-detail-title {
      text-align: center;
      color: #0043b2;
      font-size: 30px;
      font-weight: bold;
      margin: 10px 85px;
    }

    .news-detail-post {
      text-align: center;
      margin: 0 120px;
      color: #999;
      height: 60px;
      line-height: 60px;
      border-bottom: 1px solid #999;
      font-size: 12px;

      span {
        margin-right: 10px;
      }
    }

    .news-detail-content {
      padding: 10px 50px;
      min-height: calc(100vh - 122px - 48px - 330px);
      margin: 0 80px;
      line-height: 36px;
    }
  }
}
</style>
