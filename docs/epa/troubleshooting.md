---
id: epa/troubleshooting
title: EPA系列故障排查
series: epa
model: EPA系列
type: troubleshooting
version: v1.0
applies_to: []
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: feishu
supersedes: null
---

<!-- 迁移自飞书文档 `Dwe4wd4DPiHIkTkLqAcc4aGrnoe`（EPA系列故障排查）。中文正文唯一权威源为飞书技术支持中心，本仓库为逐字节镜像；
     图片与视频资产托管在本仓库 Release（见 release/manifest.json）。
     迁移日期：2026-12-29 -->
## 硬件测试

![图片是一张硬件测试流程图，用于指导EPA系列设备的硬件问题排查。图中从“没有电源”开始，若电源适配器正常则检查主板，不正常则更换主板。接着进行打印技术测试卡，若出现进卡问题，需检查卡片等；若走卡问题，需检查卡在打印头下面等；若卡在打印头上面，需检查卡片弹出是否有打印内容。最后，若卡片弹出有打印内容，需检查带如何安装等。该图与文档中硬件测试部分紧密相关，为硬件问题排查提供清晰步骤。](assets/Und3blqQnoyW4LxT2ymcDJBhncb.png)

## 通信测试

![图片是一张通信测试流程图，位于文档“通信测试”部分。图中从“遇到问题”开始，经安装管理员权限启动、网络通信、USB通信、移动模式启动等步骤，最终指向“打印机测试”。其中，网络通信和USB通信分别有分支，网络通信分支下有“驱动程序”“打印机”“打印测试”等步骤；USB通信分支下有“驱动程序”“打印机”“打印测试”等步骤。该图与文档中通信测试内容紧密相关，直观呈现了通信测试的流程。](assets/LMd0bi515ohYw0x3UercN9MBnVc.png)

## 软件测试

![图片展示了软件测试流程，以激活打印机调试模式的软件测试为例。左侧为不同软件下的测试，如CardPresso、Mentor、Magari等。中间是微软Windows平台，包含软件、1 - 位置文件、SPOOL、驱动等元素。右侧是打印机，通过USB以太网连接。下方有驱动选项，包括色彩管理、黑白打印、彩色打印、彩色文字、灰度、颜色调整等。右侧还列出参数设置，如点数、MAC地址等。该图与文档中软件测试部分上下文对应，直观呈现测试内容。](assets/LmsTbZpYfoDzuQx1JLNc1lqrnpU.png)

## **[技术支持（点击）](https://work.weixin.qq.com/kfid/kfc97e9465179961f55)**

![这张图片是一个方形二维码，属于EPA系列故障排查相关的内容，用于通信测试环节。二维码整体由黑色模块在白色背景上排列构成，四个角落分布着用于定位的典型QR码位置探测图形，中心位置带有绿色的微信应用图标标识，这应该是用于相关人员扫描联系或获取EPA系列故障排查的通信相关指引内容，辅助故障排查工作中的沟通或信息获取。](assets/HEteb3GqooNE0RxySZWcdkDZnZb.png)
