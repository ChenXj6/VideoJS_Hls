import request from '@/utils/request'

export function getVideoKey(videoId) {
  return request({
    url: `/client/encrypted/video/key/${videoId}`,
    method: 'get',
    headers: {
      'Content-Type': 'application/octet-stream'
    }
  })
}

export function getVideoUrl(videoId) {
  return request({
    url: `/client/encrypted/video/playUrl/${videoId}`,
    method: 'get',
  })
}