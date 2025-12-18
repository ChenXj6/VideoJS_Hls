import request from '@/utils/request'

/**
 * 图书馆获取红色影视详情
 * @param {*} params 传递参数对象
 * @returns 返回promise，成功解析为获取最新课程轮播图数据，失败返回对应的错误信息
 */
export function getVideoInfo(videoId) {
  return request({
    url: `/client/encrypted/video/${videoId}`,
    method: 'get'
  })
}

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

export function downFileVideo(id) {
  return request({
    url: `/system/video/getInfo/${id}`,
    method: 'get'
  })
}