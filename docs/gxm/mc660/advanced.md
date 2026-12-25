---
id: gxm/mc660/advanced
title: MC660 进阶使用教程
series: gxm
model: MC660
type: advanced
version: v1.0
applies_to: [MC660]
last_reviewed: 2026-12-24
review_cycle: 180
source_of_truth: github
supersedes: null
---

<!-- 迁移自飞书文档 `MjJAwLQ0FiTmLukjBescvt73nvf`（MC660 进阶使用教程）。原始内容保留自飞书权威版本；
     图片与视频资产待迁移到本仓库 Release（见 release/manifest.json）。
     迁移日期：2026-12-24 -->
## MC660进阶驱动教程

### 转印速度和转印温度设置

在菜单栏，找到**Matica/Device Configurator**打开
![图片展示了Windows系统开始菜单界面，其中“Matica”文件夹被红色框线突出显示，其下“Device Configurator”选项也被红色框线标出。图片与文档中“转印速度和转印温度设置”部分上下文相关，对应文档中“在菜单栏，找到Matica/Device Configurator打开”的操作步骤，直观呈现了在Windows系统中找到并打开“Device Configurator”以进行相关设置的操作位置。](assets/JFKebasZXo533UxG1Lfcn22Snkc.png)

![图片展示的是EDisS](assets/N3rqbCAHkoRtyPxEFkxczeSgnDX.png)

### 打印图像颜色优化

在菜单栏，找到**Matica/Device Configurator**打开
![图片展示了Windows系统开始菜单界面，其中“Matica”文件夹被红色框线突出显示，其下“Device Configurator”选项也被红色框线标出。图片与文档中“打印图像颜色优化”部分上下文相关，对应操作步骤中“在菜单栏，找到Matica/Device Configurator打开”的内容，直观呈现了在Windows系统中找到并打开“Device Configurator”以进行相关设置的操作位置。](assets/TVj2bw4BxojSw6xYNvvcdejPnBb.png)

![图片展示的是EDISecure Device Configurator v1.0.282版本界面，用于MC660进阶驱动设置。界面左侧有“分组”“配置文件”“选项”等选项卡，当前选中“配置文件”。右侧显示MC660设备信息及设置选项，如图像设置、色带设置等。图片中红色箭头指向“配置文件”选项卡，红色框突出显示“MC660 (ip)”设备，还有“从设备提取”“导入设置”按钮，提示点击提取并写入设置。该图片与文档中“打印图像颜色优化”部分相关，用于指导用户在该软件中进行相关设置操作。](assets/ZzjcbgmlzoMIRexMbmEcy5GlnAb.png)

### UV/珠光防伪打印设置

![图片展示了GoodCard Studio 2.0软件界面及MC660打印机属性窗口。左侧是设计界面，有打印图标等工具栏。右侧是打印机属性窗口，有常规、共享、端口、高级、颜色管理、安全等选项卡。图片中用红色框和箭头标注了三个关键操作步骤：①点击打印图标；②点击打印机属性；③点击首选项。这些操作步骤与文档中“UV/珠光防伪打印设置”部分相关，指导用户进行相关设置操作。](assets/W4YiburOHoIjb4xqIcWctsgBnWf.png)

![图片展示了MC660打印机的打印首选项界面。左侧有General、Layer、K、UV/SC、PO等选项，其中Layer和UV/SC addCriterion图片ID：](assets/YfzZbDfYxo4dEwxwZWecvYoEnle.png)

### UV色带打印特别说明

## MC660网络安装教程（适用网线连接）

### 用网线连接之后到机器屏幕查看IP地址

**记下打印机屏幕显示的ip，后面添加打印机需要用到**

<!-- 飞书内嵌视频 token: QGaobTbI5o5DjhxZxOlc5Rj8ns7（已收录至 tutorials-v1.0 Release）-->

### 添加网络打印机

**在菜单栏，找到Matica/Device Configurator打开（打印机驱动，必装）**
![图片展示了Windows系统任务栏中“Matica”文件夹下的内容，其中“Device Configurator”被红色框突出显示。该 自动生成的图片描述](assets/PJnFbieCUosXShx3HOEcsItrnMg.png)
①
![图片展示的是Matica/Device Config务器中添加网络打印机时的“Choose devices”界面。界面中选中“Device Group to be configured on my PC””选项，下方有“Printer”等设备选项，其中“Printer”前有勾选。界面底部有“Back”“Next”“Cancel”三个按钮，其中“Next”按钮被红色框出突出显示。该图片对应文档中“在菜单栏，找到Matica/Device Configurator打开（打印机驱动，必装）”操作步骤，是添加网络打印机过程中的选择设备界面。](assets/NsajbJIiKoG5OLxV6ooc0RpVnih.png)
③
![图片展示的是MC660添加网络打印机过程中的 “Configure device 1” 界面。界面中 “Model” 显示为 “MC660” 。端口选项处，已勾选 “LAN” 。右侧 “Address” 下方有输入框，箭头指向此处并提示输入打印机显示的IP地址。该图片与上文 “添加网络打印机” 的内容相关，是添加网络打印机操作步骤中的一部分，指导用户在特定界面设置网络连接相关参数以完成打印机添加。](assets/Jlb4bcVmBoh80rxovZbcWQi6nYb.png)
⑤

![图片展示的是EDIsurec Device Configurator v1.0.303 addCriterion3.11软件界面。左侧有“分组”“配置文件”“Encoding Setup”“选项”“关于...”等选项卡，其中“分组”选项被红色框线突出显示。右侧是打印机列表，显示“MC 6 series Gudecard MC660”等信息。图片中“Printer Wizard”和“New Printer”选项被红色箭头指向，提示点击添加，与上下文“在菜单栏，找到Matica/Device Configurator打开（打印机驱动，必装）”及“添加添加网络打印机”等内容相关，指引用户进行网络打印机添加操作。](assets/OmTMbj0mOoNn0DxBcJYcQ6vZn1f.png)
②
![图片](assets/LYgJbFWa8okZZnxnZYwcYCx1nef.png)
④
![图片展示的是MC660网络打印机添加过程中“Device Line and printer name”界面。界面上方显示“Printer Wizard”和“Device Line and printer name”。中间部分有颜色突出显示的“Windows printer name”处，输入框内显示“Gudecard MC660”。下方有“Set as default printer”选项，界面底部有“Back”“Next”“Cancel”按钮。该图片与上下文关系紧密，是添加网络打印机步骤中设置打印机名称的界面展示。](assets/HD1Hbw3aeoEK6JxFFRPcuvRinEg.png)
⑥

**MC660网络打印机添加完成**
