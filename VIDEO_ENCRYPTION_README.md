# 视频切片加密模块使用说明

## 一、功能概述

本模块实现了基于HLS协议的视频切片和AES-128加密功能，提供完整的视频上传、处理、加密、播放流程。

### 核心功能

1. **视频上传与处理**
   - 支持多格式视频上传
   - 自动转码为HLS格式
   - 自动切片（可配置切片时长）
   - AES-128加密

2. **安全机制**
   - 每个视频独立AES密钥
   - 密钥加密存储到数据库
   - 播放URL带时效签名
   - 密钥请求需要权限验证

3. **播放支持**
   - HLS协议标准播放
   - 浏览器原生支持
   - 自动解密播放
   - 支持自适应码率（扩展）

## 二、技术架构

### 技术栈

- **视频处理**: FFmpeg
- **加密算法**: AES-128
- **存储**: MinIO
- **协议**: HLS (HTTP Live Streaming)
- **前端播放器**: Video.js / hls.js

### 模块结构

```
ruoyi-study/
├── domain/
│   ├── VidEncryptedVideo.java          # 视频实体类
│   └── dto/
│       ├── VideoUploadDTO.java         # 上传DTO
│       ├── VideoPlayUrlDTO.java        # 播放URL DTO
│       └── VideoProcessResultDTO.java  # 处理结果DTO
├── service/
│   ├── IVidEncryptedVideoService.java
│   └── impl/
│       └── VidEncryptedVideoServiceImpl.java
├── mapper/
│   └── VidEncryptedVideoMapper.java
├── controller/
│   ├── VidEncryptedVideoController.java        # 管理端
│   └── ClientVidEncryptedVideoController.java  # 前台端
├── util/
│   ├── FFmpegVideoProcessor.java      # FFmpeg处理工具
│   ├── VideoMinioManager.java         # MinIO管理工具
│   └── VideoEncryptionUtil.java       # 加密工具
└── config/
    ├── VideoEncryptionConfig.java     # 加密配置
    ├── VideoProcessConfig.java        # 处理配置
    └── AsyncConfig.java               # 异步配置
```

## 三、环境配置

### 1. 数据库配置

执行建表脚本：

```sql
-- 见 sql/vid_encrypted_video.sql
```

### 2. 应用配置

在 `application-dev.yml` 中添加配置：

```yaml
# FFmpeg配置
ffmpeg:
  path: ffmpeg  # FFmpeg可执行文件路径（如：D:/ffmpeg/bin/ffmpeg.exe）

# 视频处理配置
video:
  process:
    ffmpeg-path: ffmpeg
    work-dir: /tmp/video-process/  # 临时工作目录
    default-segment-duration: 10   # 默认切片时长（秒）
    auto-generate-poster: true     # 是否自动生成封面
    poster-time: 1                 # 封面截取时间点（秒）
    max-concurrent-processing: 3   # 最大并发处理数
  
  # 加密配置
  encryption:
    enabled: true
    secret: VideoEncryptionSecret2025  # 系统密钥（用于加密AES密钥）
    key-size: 128                      # AES密钥长度
  
  # 签名配置
  sign:
    secret: VideoSignSecret2025        # 签名密钥
    expire-hours: 1                    # 签名有效期（小时）

# MinIO配置
minio:
  endpoint: http://192.168.10.24:9000
  accessKey: admin
  secretKey: admin123
  bucketName: videos  # 视频专用桶

# 文件上传大小限制
spring:
  servlet:
    multipart:
      max-file-size: 500MB
      max-request-size: 500MB
```

### 3. FFmpeg安装

**Windows:**
```bash
# 下载 FFmpeg
# https://ffmpeg.org/download.html
# 解压后配置环境变量或指定完整路径
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

**验证安装:**
```bash
ffmpeg -version
```

### 4. MinIO配置

确保MinIO服务正常运行，并创建视频专用桶：

```bash
mc mb minio/videos
```

## 四、API接口说明

### 管理端接口

#### 1. 上传视频

**接口地址:** `POST /study/encrypted/video/upload`

**请求参数:**
```
videoFile: 视频文件（MultipartFile）
posterFile: 封面文件（可选）
title: 视频标题
description: 视频描述（可选）
segmentDuration: 切片时长（默认10秒）
deptId: 所属部门ID（可选）
```

**响应示例:**
```json
{
  "code": 200,
  "msg": "视频上传成功，正在处理中",
  "data": "abc123def456"  // videoId
}
```

#### 2. 查询视频列表

**接口地址:** `GET /study/encrypted/video/list`

**请求参数:**
```
title: 标题（模糊查询）
status: 状态（0-处理中 1-可播放 2-失败）
deptId: 部门ID
```

#### 3. 获取视频详情

**接口地址:** `GET /study/encrypted/video/videoId/{videoId}`

#### 4. 获取播放地址

**接口地址:** `GET /study/encrypted/video/playUrl/{videoId}`

**响应示例:**
```json
{
  "code": 200,
  "data": {
    "videoId": "abc123",
    "title": "示例视频",
    "m3u8Url": "http://minio:9000/videos/abc123/hls/index.m3u8",
    "posterUrl": "http://minio:9000/videos/abc123/poster.jpg",
    "duration": 120,
    "sign": "e10adc3949ba59abbe56e057f20f883e",
    "expireTime": 1700123456789
  }
}
```

#### 5. 重新处理视频

**接口地址:** `PUT /study/encrypted/video/reprocess/{videoId}`

#### 6. 删除视频

**接口地址:** `DELETE /study/encrypted/video/{ids}`

### 前台端接口

#### 1. 查询视频列表

**接口地址:** `GET /client/encrypted/video/list`

#### 2. 获取视频详情

**接口地址:** `GET /client/encrypted/video/{videoId}`

#### 3. 获取播放地址

**接口地址:** `GET /client/encrypted/video/playUrl/{videoId}`

#### 4. 获取解密密钥（HLS播放器自动调用）

**接口地址:** `GET /client/encrypted/video/key/{videoId}`

**请求参数:**
```
userId: 用户ID
timestamp: 时间戳
sign: 签名
```

**说明:** 此接口会被HLS播放器根据M3U8文件中的`#EXT-X-KEY`标签自动调用。

## 五、前端播放示例

### 使用 Video.js

```html
<!DOCTYPE html>
<html>
<head>
    <link href="https://vjs.zencdn.net/7.20.3/video-js.css" rel="stylesheet">
</head>
<body>
    <video id="myVideo" class="video-js vjs-default-skin" controls 
           preload="auto" width="800" height="450">
        <source src="" type="application/x-mpegURL">
    </video>

    <script src="https://vjs.zencdn.net/7.20.3/video.js"></script>
    <script>
        const videoId = 'abc123';  // 视频ID
        const token = localStorage.getItem('token');

        // 获取播放地址
        fetch(`/client/encrypted/video/playUrl/${videoId}`, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        })
        .then(res => res.json())
        .then(data => {
            if (data.code === 200) {
                const playInfo = data.data;
                
                // 初始化播放器
                const player = videojs('myVideo', {
                    html5: {
                        hls: {
                            // 自定义密钥请求
                            xhr: {
                                beforeRequest: function(options) {
                                    // 添加签名参数
                                    const url = new URL(options.uri);
                                    url.searchParams.set('userId', playInfo.userId);
                                    url.searchParams.set('timestamp', playInfo.expireTime);
                                    url.searchParams.set('sign', playInfo.sign);
                                    options.uri = url.toString();
                                    
                                    // 添加认证头
                                    options.headers = {
                                        'Authorization': 'Bearer ' + token
                                    };
                                    return options;
                                }
                            }
                        }
                    }
                });

                // 设置播放源
                player.src({
                    src: playInfo.m3u8Url,
                    type: 'application/x-mpegURL'
                });

                // 设置封面
                if (playInfo.posterUrl) {
                    player.poster(playInfo.posterUrl);
                }
            }
        });
    </script>
</body>
</html>
```

### 使用 hls.js

```html
<!DOCTYPE html>
<html>
<body>
    <video id="video" controls width="800"></video>
    
    <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
    <script>
        const video = document.getElementById('video');
        const videoId = 'abc123';
        
        fetch(`/client/encrypted/video/playUrl/${videoId}`)
        .then(res => res.json())
        .then(data => {
            if (Hls.isSupported()) {
                const hls = new Hls({
                    xhrSetup: function(xhr, url) {
                        // 自定义密钥请求
                        if (url.includes('/key/')) {
                            xhr.setRequestHeader('Authorization', 'Bearer ' + token);
                        }
                    }
                });
                
                hls.loadSource(data.data.m3u8Url);
                hls.attachMedia(video);
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Safari原生支持
                video.src = data.data.m3u8Url;
            }
        });
    </script>
</body>
</html>
```

## 六、工作流程

### 上传处理流程

```
1. 用户上传视频
   ↓
2. 创建视频记录（状态：处理中）
   ↓
3. 上传原始视频到MinIO
   ↓
4. 异步处理开始
   ├─ 下载原始视频到本地
   ├─ 获取视频信息（时长、分辨率）
   ├─ 生成AES密钥和IV
   ├─ 创建密钥文件
   ├─ FFmpeg切片加密（HLS + AES-128）
   ├─ 上传切片到MinIO
   ├─ 生成/上传封面图
   └─ 更新视频状态为"可播放"
   ↓
5. 清理本地临时文件
```

### 播放流程

```
1. 前端请求播放地址
   ↓
2. 后端验证权限
   ↓
3. 生成带签名的M3U8 URL
   ↓
4. 前端加载M3U8文件
   ↓
5. 解析到 #EXT-X-KEY 标签
   ↓
6. 自动请求密钥接口（带签名）
   ↓
7. 后端验证签名并返回AES密钥
   ↓
8. 播放器下载TS切片
   ↓
9. 自动AES解密
   ↓
10. 播放视频
```

## 七、常见问题

### 1. FFmpeg未找到

**问题:** `java.io.IOException: Cannot run program "ffmpeg"`

**解决:** 
- 确认FFmpeg已安装
- 配置正确的FFmpeg路径
- Windows需要使用完整路径（如：`D:/ffmpeg/bin/ffmpeg.exe`）

### 2. 视频处理失败

**问题:** 视频状态为"处理失败"

**排查步骤:**
1. 查看`fail_reason`字段
2. 检查FFmpeg日志
3. 确认视频格式是否支持
4. 检查磁盘空间
5. 确认MinIO连接正常

### 3. 无法播放视频

**问题:** 前端播放器报错

**排查步骤:**
1. 检查M3U8文件是否正常
2. 检查密钥接口是否返回正确
3. 检查签名是否有效
4. 查看浏览器控制台错误
5. 确认跨域配置

### 4. 密钥请求403

**问题:** 获取密钥时返回403

**原因:**
- 签名验证失败
- 签名已过期
- 用户无权限

**解决:** 检查签名生成逻辑和时效配置

## 八、性能优化建议

1. **异步处理**: 视频处理使用异步线程池，不阻塞上传
2. **CDN加速**: MinIO前置CDN节点
3. **多码率支持**: 生成多个分辨率版本
4. **切片缓存**: 合理设置TS文件缓存时间
5. **并发控制**: 限制同时处理的视频数量
6. **清理策略**: 定期清理临时文件和失败记录

## 九、安全建议

1. **密钥管理**
   - 密钥加密存储在数据库
   - 定期更换系统级密钥
   - 不在日志中输出密钥

2. **访问控制**
   - 播放前验证用户权限
   - 使用时效签名
   - 限制密钥请求频率

3. **防盗链**
   - Referer检查
   - IP白名单（可选）
   - 用户标识水印

4. **监控告警**
   - 异常访问监控
   - 处理失败告警
   - 存储空间监控

## 十、扩展功能

### 可扩展方向

1. **多码率自适应**
   - 生成多个分辨率
   - 主M3U8索引文件
   - 根据网络自动切换

2. **DRM支持**
   - Widevine
   - FairPlay
   - PlayReady

3. **AI处理**
   - 智能封面选择
   - 视频内容审核
   - 自动字幕生成

4. **统计分析**
   - 播放次数统计
   - 观看时长分析
   - 用户行为追踪

## 十一、联系支持

如有问题，请联系技术支持或查看日志文件。

