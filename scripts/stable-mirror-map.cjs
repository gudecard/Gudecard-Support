// 正式版（stable）飞书 → GitHub 镜像映射表（构建 manifest v2 用）
// 每个资产：feishuToken（唯一）、name（GitHub Release 资产名，ASCII 规范名）
const RELEASES = [
  {
    tag: 'driver-xr260d-k-v3.1.3.1099',
    kind: 'driver', series: 'gxm', model: 'XR260D_K', version: '3.1.3.1099', platform: 'multi',
    title: 'XR260D_K 系列官方驱动（正式版 v3.1.3.1099）',
    feishuFolder: 'gxm/xr260d-k',
    assets: [
      ['Pk93bNqP4oe29nx4JPocYf3mnsf', 'XR260D-K_Win_Driver_v3.1.3.1099_MPD-3209_win10_win11.zip', { primary: true, os: 'Windows', label: 'Windows 10/11 主推驱动（X_MA v3.1.3.1099 [MPD-3209]）' }],
      ['DHeTbS0AsoolYpxotbNcjHbWnmf', 'XR260D-K_Win_Driver_v3.1.3.1099_MPD-3209_manual_xp7_8_10.zip', { os: 'Windows', label: 'Windows XP/7/8/10 手动安装版（X_MA v3.1.3.1099 [MPD-3209]）' }],
      ['RESBbN6ezoEpfWxcyoYcOtUinuh', 'XR260D-K_Driver_Install_Notes_CN.txt', { os: 'Windows', label: '驱动安装说明（中文）' }],
      ['CKg2byzv8oAJFIxXpyjclqQjnTd', 'XR260D-K_XP_Win7_Manual_Install_Guide.jpg', { os: 'Windows', label: 'XP/Win7 手动安装驱动教程图' }],
      ['C9CzbBZbKoIJYXxItFjc9bnanPh', 'XR260D-K_Backup_Driver_v3.1.3.1099_MPD-3190_half_grid.zip', { backup: true, os: 'Windows', label: '备用驱动：半格色带打印边缘有锯齿专用（X_MA v3.1.3.1099 [MPD-3190]）' }],
      ['Xm9gbxAJHoIv2AxXt64cuNUgnHb', 'XR260D-K_Backup_Driver_v3.1.2.1096_MPD-3042_half_grid_test.zip', { backup: true, os: 'Windows', label: '备用驱动：半格色带打印文字缺失专用（X_MA v3.1.2.1096 MPD_3042 Half_Grid_Test）' }],
      ['Awa8bXyEkoizopxeBlHcwj9GnMb', 'XR260D-K_Backup_Driver_v3.1.2.1095_win10_11.zip', { backup: true, os: 'Windows', label: '备用驱动：X_MA v3.1.2.1095（win10_11）' }],
      ['Kl17bYaHsoG4Tixjxinc8jzknZw', 'XR260D-K_Backup_Driver_v3.1.2.1095_manual_xp7_8_10.zip', { backup: true, os: 'Windows', label: '备用驱动：X_MA v3.1.2.1095（win_xp_7_8_10 手动安装）' }],
      ['JdD5bcqw7oozvbxfd8UcKB9BnNd', 'XR260D-K_Backup_Driver_v3.0.1.966_win10_11.zip', { backup: true, os: 'Windows', label: '备用驱动：X_MA v3.0.1.966（win10_11）' }],
      ['S2UIb57lVomfZHx5xK3cdDe6nOl', 'XR260D-K_Backup_Driver_v3.0.1.966_manual_xp7_8.zip', { backup: true, os: 'Windows', label: '备用驱动：X_MA v3.0.1.966（win_xp_7_8 手动安装）' }],
      ['PIf0bSsCVoH8HpxiCqRcdgainre', 'XR260D-K_Backup_Driver_v2.8.2.779_xp_win7_8.zip', { backup: true, os: 'Windows', label: '备用驱动：X_MA v2.8.2.779（XP/win7/8 专用）' }],
      ['Ho9ibvl4Lor3DnxU24wch9X3npO', 'XR260D-K_Backup_Driver_v2.8.1.777_xp_win7_8.zip', { backup: true, os: 'Windows', label: '备用驱动：X_MA v2.8.1.777（XP/win7/8 专用）' }],
      ['YgL5bksysoKhDex9ZG0colnknJb', 'XR260D-K_Kylin_Driver.zip', { os: 'Kylin', label: '银河麒麟系统驱动' }],
      ['Ufbxbeg2DoYEKkxoaY3csLwNnYc', 'XR260D-K_Kylin_V10_Printer_Manual_20200221.docx', { os: 'Kylin', label: '银河麒麟桌面 V10 打印机使用手册' }],
      ['SE4obLEZxo7X1Zx7RZ9cGAUGnDe', 'XR260D-K_Mac_Driver_1.3.4_x86.zip', { os: 'macOS', label: 'macOS 驱动（x86）v1.3.4' }],
      ['RwVbbjSHTowyP5xYA5NcF3Xgnab', 'XR260D-K_Mac_Driver_1.3.4_arm64.zip', { os: 'macOS', label: 'macOS 驱动（arm64）v1.3.4' }],
      ['IPt0bbWsDoHZS4xeAojcvE47njh', 'XR260D-K_Mac_Driver_Notes_CN.txt', { os: 'macOS', label: 'macOS 驱动说明（中文）' }],
      ['GORIbou7foghGdxu8p7czK9bn6s', 'XR260D-K_Mac_QuickStart_CN.pdf', { os: 'macOS', label: 'macOS 快速入门指南（中文 PDF）' }],
      ['TOUab8v0aojz3bxZKMxccQD7nNe', 'XR260D-K_Mac_QuickStart_CN.docx', { os: 'macOS', label: 'macOS 快速入门指南（中文 Word）' }],
      ['T5hybaJYMoYJoWxmQrfcpHQGnng', 'XR260D-K_Mac_QuickStart_EN.pdf', { os: 'macOS', label: 'macOS QuickStart Guide（EN PDF）' }],
      ['TPQHb98pdoCC2fxKUsjc4p8AnHc', 'XR260D-K_Mac_Driver_Install.mp4', { os: 'macOS', label: 'macOS 驱动安装视频' }],
      ['UP6Sb4JOYoloTUxYsOrcpmTfnlg', 'XR260D-K_Mac_WORD_Template_CR80_Single_Sided.docx', { os: 'macOS', label: 'macOS Word 打印示例（CR80 单面）' }],
      ['H7NtbxGBQoG4b9xLmwUckRSJn0e', 'XR260D-K_Mac_WORD_Template_CR80_Double_Sided.docx', { os: 'macOS', label: 'macOS Word 打印示例（CR80 双面）' }],
    ],
  },
  {
    tag: 'driver-gs200-pro-v1.0.0.0',
    kind: 'driver', series: 'gxm', model: 'GS200_PRO', version: '1.0.0.0', platform: 'multi',
    title: 'GS200_PRO 系列官方驱动（正式版 v1.0.0.0）',
    feishuFolder: 'gxm/gs200-pro',
    assets: [
      ['ROOKbiJCrowWEGxrupQcAQiSnLh', 'GS200PRO_Win_Driver_v1.0.0.0.zip', { primary: true, os: 'Windows', label: 'Windows 驱动 v1.0.0.0' }],
      ['AQsfbsB9Eoyzj1x1DudcXLFSnOM', 'GS200_Win_Driver_v0.9.28.0.zip', { os: 'Windows', label: 'Windows 驱动 v0.9.28.0（GS200）' }],
      ['QGB2bnTqoo38dwxGloZczlgwnve', 'GS200PRO_Mac_Driver_v1.0.0.zip', { os: 'macOS', label: 'macOS 驱动 v1.0.0' }],
    ],
  },
  {
    tag: 'driver-mc660-v303.19',
    kind: 'driver', series: 'gxm', model: 'MC660', version: '303.19', platform: 'Windows',
    title: 'MC660 系列官方驱动（正式版 v303.19）',
    feishuFolder: 'gxm/mc660',
    assets: [
      ['Vuqbbp4mfo6W58xOdY0cGauFnkb', 'MC660_Win_Driver_English_v303.19.zip', { primary: true, os: 'Windows', label: 'Windows 驱动 v303.19（英文版）' }],
    ],
  },
  {
    tag: 'driver-apteo-v6.36.0.1749',
    kind: 'driver', series: 'epa', model: 'APTEO', version: '6.36.0.1749', platform: 'Windows',
    title: 'APTEO 系列官方驱动（正式版 v6.36.0.1749）',
    feishuFolder: 'epa/apteo',
    assets: [
      ['VjWCbzVK9oQCL0x2Xmvcow5YnAg', 'APTEO_Win_Driver_Evolis_Premium_Suite_6.36.0.1749.exe', { primary: true, os: 'Windows', label: 'Windows 驱动（Evolis Premium Suite v6.36.0.1749）' }],
    ],
  },
  {
    tag: 'driver-epx-agilia-v9.4.0.33906',
    kind: 'driver', series: 'epa', model: 'EPX200_ZN2 / EPX300_EP2 / AGILIA', version: '9.4.0.33906', platform: 'multi',
    title: 'EPX / AGILIA 系列官方驱动（正式版 v9.4.0.33906）',
    feishuFolder: 'epa/epx-agilia',
    assets: [
      ['RYVobcvHLocOyDx0BNYc0QHtnRc', 'EPX_AGILIA_Win_Driver_Evolis_Premium_Suite_2_9.4.0.33906.exe', { primary: true, os: 'Windows', label: 'Windows 驱动（Evolis Premium Suite 2 v9.4.0.33906）' }],
      ['OixibOyR6oWnj1xykZkcs44mnBg', 'EPX_AGILIA_Mac_Driver_Evolis_Premium_Suite_2_9.4.0.33906.pkg', { os: 'macOS', label: 'macOS 驱动（Evolis Premium Suite 2 v9.4.0.33906）' }],
      ['XZ54bJLLsoLblmx35V6cqXv1nOe', 'EPX_AGILIA_Win_Driver_Notes_EN.pdf', { os: 'Windows', label: 'E 系列 Windows 驱动说明（EN）' }],
      ['Ck3NbQzMWo3mQuxeyChcmXvmnFf', 'EPX_AGILIA_Mac_Driver_Notes_EN.pdf', { os: 'macOS', label: 'Evolis macOS 驱动说明（EN）' }],
      ['SPcAbsOVboIpdQx6Axxcin0ynFc', 'Evolis_Premium_Suite_2_Release_History.pdf', { label: 'Evolis Premium Suite 2 版本历史' }],
      ['U3psbhYNcoQUiHxJtNHc40f4nlg', 'EPA_Linux_Kylin_Driver_arm.gz', { os: 'Kylin', label: '银河麒麟 Linux 驱动（arm）' }],
      ['ZaGBbwPAjowBFwxZqa7cDSCRnme', 'EPA_Linux_Kylin_Driver_amd.gz', { os: 'Kylin', label: '银河麒麟 Linux 驱动（amd）' }],
      ['Rug9b41sComuFRxKOzhc42danXb', 'EPX_AGILIA_Win_Driver_Evolis_Premium_Suite_2_9.2.1.33013_legacy.exe', { os: 'Windows', backup: true, label: '历史驱动（Evolis Premium Suite 2 v9.2.1.33013）' }],
    ],
  },
];

// 飞书云盘正式目录根节点（public 索引 https://gudecard.feishu.cn/wiki/OkujwHySWi9Oi6kwCyjcC7kfn0p 下的云盘目录）
// key 与 manifest 的 feishuFolder 对应；token 用于 lark-cli drive files list 递归枚举
const ROOTS = [
  { key: 'general/software', name: 'GoodCard Studio软件', token: 'I2fSfdfEyl2qIAdGGlDcO8f6nse' },
  { key: 'gxm/xr260d-k', name: 'XR260D_K系列驱动', token: 'DBC3f2YzjlkLcCdIb2VcaAfGn6b' },
  { key: 'gxm/gs200-pro', name: 'GS200_PRO系列驱动', token: 'BeSvfAtmZlP0oWdUxtxcO0xHnDf' },
  { key: 'gxm/mc660', name: 'MC660驱动', token: 'URTyf7Wwilq6zYd3euEcSbvWntf' },
  { key: 'epa/apteo', name: 'APTEO驱动', token: 'Ad2wfqvQHlbnzFdpf52cnfy8nhh' },
  { key: 'epa/epx-agilia', name: 'EPX200/EPX300/AGILIA驱动', token: 'XJgjfatdFl6k2zdmmofcSpyonJg' },
];

// 飞书云盘里存在但依许可不转存的官方组件
const EXCLUDED = [
  ['P90ObBxQpotjuOxNZpycc6gRnDe', 'Microsoft .NET Framework 4 运行框架插件（Microsoft 官方组件，按许可不转存，改为官方下载源）'],
  ['G54jbYh2aoFefaxk4qAclAuEnDe', 'Microsoft Access Database Engine 数据库插件（Microsoft 官方组件，按许可不转存，改为官方下载源）'],
];

module.exports = { RELEASES, EXCLUDED, ROOTS };