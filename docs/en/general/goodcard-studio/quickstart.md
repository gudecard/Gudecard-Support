---
id: en/general/goodcard-studio/quickstart
title: GoodCard Studio Installation & User Guide
series: general
model: GoodCard Studio
type: quickstart
version: v1.0
applies_to: []
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: general/goodcard-studio/quickstart.md
---

# GoodCard Studio Installation Guide

> Software download: https://github.com/gudecard/Gudecard-Support/releases/download/software-v2.0.6.4/GoodCardStudio-v2.0.6.4-zh-CN.zip (GoodCard Studio main program; for runtime components see the [official download notes](https://github.com/gudecard/Gudecard-Support/releases/tag/software-v2.0.6.4))
> ① Click the GoodCard software download link and download the software and the runtime plug-ins. ② Open GoodCard Studio v2.0.6.4 Chinese version (or extract it) and double-click GoodCard Studio.exe to install. ③ Run the runtime plug-in installers.

**After all programs are installed, design a template and print — see the video tutorial for template creation.**

# GoodCard Studio User Guide

> Tutorial video: [GoodCard Studio Tutorial CN.mp4](https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0/GoodCardStudio-QuickStart-CN.mp4) · English video: [GoodCard Studio Tutorial EN.mp4](https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0/GoodCardStudio-QuickStart-EN.mp4)

### Installation Notes

![GoodCard Studio installation notes](../../../general/goodcard-studio/assets/Ml6ZbbhfAowf70xnmOncR3YRnoh.png)

1. The software must be installed on a drive **other than C:** — otherwise it will not work properly.
2. The Basic edition needs no registration and supports static database connections. All Gudecard printers work directly; other printer brands will show "printer not authorised" — contact support to upgrade to the Professional edition.
3. The Professional edition supports dynamic databases and ID-card readers (opening the software as administrator is required to read ID cards).
4. If you see the error "The 'microsoft.ACE.oledb.12.0' provider is not registered on the local machine": install the AccessDatabaseEngine.exe plug-in.
5. If you see a .NET error: install .NET 4.0 or later, or contact support for the download.

### Basic Functions

![GoodCard Studio main window](../../../general/goodcard-studio/assets/GhmnbXY5PozUA8xeEXfctdPInkg.png)
![GoodCard Studio layout settings](../../../general/goodcard-studio/assets/QPQfbCwaNoT1GZxCytic0FkjnTh.png)

1. The default card size is the CR80 standard card size, which fits most card printers.
2. Thermal-transfer print size differs from direct-to-card printing — contact support for the exact size.
3. For other card or label sizes, set the size according to the actual card.
4. If a pre-printed card needs no background, untick the background option.

![GoodCard Studio printing settings 1](../../../general/goodcard-studio/assets/EQ45bqC8qodXdpxQMWzcMTO1nsf.png)
![GoodCard Studio printing settings 2](../../../general/goodcard-studio/assets/PDmWbUSeWoLM35xJxmCcC7zSnKb.png)
![GoodCard Studio printing settings 3](../../../general/goodcard-studio/assets/Wf4GbUwQYo41IxxlV2ec7Glgnsh.png)

### Adding a Background Image

1. Keep image pixels within 1000 and file size within 1–2 MB, otherwise memory overflow is likely.
2. Only JPG, BMP and PNG are supported; convert other formats with Photoshop, Illustrator or similar software.
3. RGB colour mode is recommended.
4. For the best print quality, insert the logo, background, portrait photo and text in separate layers — this gives the best output and makes later batch printing identical to the proof card.

![Adding a background image 1](../../../general/goodcard-studio/assets/GF0Bbi1CdoUhGSxgHLMcpgoWnGf.png)

![Adding a background image 2](../../../general/goodcard-studio/assets/HjZ8bf4uXoYpQExbur0c4uCvnMe.png)

### Adding a Photo

1. Keep photo pixels within 1000 and file size within 1–2 MB, otherwise memory overflow is likely.
2. A clear, full, clean portrait with no colour cast is the first requirement for good print quality.
3. You can capture a photo with a webcam: click the capture button, take the photo and click OK to insert it into the software.

![Adding a photo 1](../../../general/goodcard-studio/assets/NB4Fb9Ab2ouJ28xSRa1cgI02nmb.png)
![Adding a photo 2](../../../general/goodcard-studio/assets/W4nrbDIyAokFNpxOLsscjXVEnVf.png)

![Adding a photo 3](../../../general/goodcard-studio/assets/BvxzbMhuro1sVrxULYAcK2ksnyd.png)
![Adding a photo 4](../../../general/goodcard-studio/assets/AEm6bJq21onZPcxdOUQcBDCbnyf.png)

### Adding Text

1. For better print quality and consistent output, put text fields in their own layers — this also makes it easy to connect a database for batch printing later.
2. For Chinese text, use Source Han Sans (open-source font); avoid SimSun (Song typeface) as its thin strokes lose detail in printing. For English and digits, use Arial or another Latin font.

![Adding text 1](../../../general/goodcard-studio/assets/Jfi0b8xnjo1LOhxKoiCcRDt4nog.png)

![Adding text 2](../../../general/goodcard-studio/assets/GkIibX793oHjWHxDRSycbPWfn9M.png)

### Adding Barcodes and QR Codes

1. **Barcode or QR code shows "Error"**
   The barcode or QR code area is too small to display the data completely — enlarge the barcode area. (A barcode adapts its size to the amount of data: the more data, the denser the code, and beyond a certain density it will fail if the area is not enlarged.)

![Barcode error](../../../general/goodcard-studio/assets/NTiebmwDOoHZilxp9Fbchj5xnkb.png)

**Note: barcodes accept only English letters and digits — no Chinese or other characters.**

2. **Barcode or QR code cannot be scanned**
   The area is too small to render the data completely, so it cannot be scanned. Enlarge the barcode area. (Barcodes and QR codes need more space as data grows; in a small area the data is squeezed densely. A monitor is 1920\*1080 while a card prints at 86\*54, so data and information must be laid out at the real print size.)

![Barcode area settings](../../../general/goodcard-studio/assets/G2BdbtfVLoNUQaxwd2ncxA6Vn8g.png)

**The more content a QR code holds, the larger the symbol version must be set for it to display.**

![QR code settings 1](../../../general/goodcard-studio/assets/SlUtbuCOoo7PAIxVO9ocf53znlg.png)
![QR code settings 2](../../../general/goodcard-studio/assets/OfwQbUhUYoevUaxCFzRcPqgwnTh.png)

### Printing and Print Settings

1. After confirming the print data is correct, click Print and select the correct printer (selecting a wrong printer reports "not authorised").

2. After selecting the printer, click Printer Properties to configure the printer, then save the print parameters.

![Print settings dialog](../../../general/goodcard-studio/assets/GrEnbUxEaonQZexhiOGcK1lsnHb.png)

### Creating and Connecting a Database

1. Prepare the Excel sheet to connect: the data format is shown below (each column is one field), and put the sheet and the photos in the same folder.

![Database Excel format 1](../../../general/goodcard-studio/assets/TvuXbGZzxoxORLxL9ZmcKJrinQg.png)
![Database Excel format 2](../../../general/goodcard-studio/assets/NAPIbXeZmoP6ouxaKUfcfgaRnCe.png)

**Photo file names must match the field values in the sheet to be recognised.**

![Photo naming](../../../general/goodcard-studio/assets/V6sJbjPACocJafxV1AQct1YqnUg.png)

2. In the software click Database → Static Database → Excel File → OK to connect, then map the data fields.

![Static database 1](../../../general/goodcard-studio/assets/AuvnbErAnoRMsZxVDEEcg15cnUf.png)
![Static database 2](../../../general/goodcard-studio/assets/NtkLbCGnUoO2Cjxzub7c4UNOnFg.png)
![Static database 3](../../../general/goodcard-studio/assets/PycebmFdBo0KizxT8drcnZAOnId.png)

### Linking Text and Photos to the Database

1. To link text data (same for barcode and QR code): right-click the text → Properties → Dynamic Data Source → select the correct field.

2. To link photo data: click Insert Picture → Dynamic Data Source → Photo → File Name → jpg → Path (point to the photo folder).

![Photo data source settings](../../../general/goodcard-studio/assets/DPqlbOn0lo70rhxwdwtc2axtnEh.png)

### Dynamic Database Tutorial

1. The dynamic database is a Professional edition feature and requires registration.

![Dynamic database 1](../../../general/goodcard-studio/assets/N32sbdMLHo45GCxDr8FctKB7nNc.png)

2. The dynamic database is mainly for on-site card issuance: it saves data in a fixed format so the database grows reliably, supports manual data entry and photo capture, and supports an ID-card reader that inserts data and captures the ID photo automatically. Text binding is the same as the static database — just use the matching field name.

![Dynamic database 2](../../../general/goodcard-studio/assets/QMBKbIQBVop79IxEQePcFv7PnGh.png)

For photos choose Dynamic Data Source → select field → photo file name → file path → leave image type unselected.

![Dynamic database 3](../../../general/goodcard-studio/assets/EKedbFnvcozsOUxSIlYcoOwinqb.png)

3. Dynamic database data management.

![Dynamic database 4](../../../general/goodcard-studio/assets/Y1a1bXcnsohcLSx5h3vcbuggnFP.png)
![Dynamic database 5](../../../general/goodcard-studio/assets/Hb92beJzoo1gUkxgCeMcyaXnnSg.png)

## GoodCard Studio Notes

> **Print template design & production rules**
> **1. Background image parameters:** match the pixels and resolution to the printer. For a 600 DPI printer use 2026×1284 pixels at 600 dpi or higher; for a 300 DPI printer use 1016×642 pixels at 300 dpi or higher — keep parameters matched to the device to reduce blur.
> **2. Variable photo parameters:** use 300 dpi or higher for all variable photos, with pixel size set reasonably for the actual print area; never use low-resolution photos upscaled to high pixel counts — they print blurry and jagged.
> **3. Text variables:** add all text in the software as plain text; avoid converting text into images, which makes it blurry and prints poorly.
> **4. Design elements:** for colour content prefer pure basic colours such as red, black, white, blue and yellow; keep lines and gradients crisp without blur or banding to improve colour and line reproduction.
> **5. File format & print jobs:** compress background images and photos to JPG while keeping the resolution: 300 dpi (1013\*642) or 600 dpi (2026x1284). Keep each print job within the hopper capacity — e.g. 100 cards — to avoid job failure from running out of cards.
> **6. Text sharpness:** some fonts (e.g. SimSun) have thin strokes that may print faintly or weakly in black — use a fuller font such as Microsoft YaHei where appropriate, and avoid converting text to images.

## Attachments

> [GoodCard Studio & Printing Common Issues](./troubleshooting.md)