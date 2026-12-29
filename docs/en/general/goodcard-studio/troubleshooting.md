---
id: en/general/goodcard-studio/troubleshooting
title: GoodCard Studio & Printing Common Issues
series: general
model: GoodCard Studio
type: troubleshooting
version: v1.0
applies_to: []
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: general/goodcard-studio/troubleshooting.md
---

# GoodCard Studio & Printing Common Issues

## Printing reports "printer not authorised"

> Fix: open Printer Properties and add "Gudecard" in front of the original printer name.

![Printer properties: rename the printer](../../../general/goodcard-studio/assets/RQj4blfeQoQ83uxWGYwcClDlncc.png)

![Printer name with Gudecard prefix](../../../general/goodcard-studio/assets/QlCxbNXbboPFVKxFIAAcj4U6nsc.png)

## Software page displays incorrectly (content cut off)

> Fix: change the software DPI setting.
> Note: Windows 7 cannot change the software DPI — set the system display scaling back to 100% instead.

![DPI setting 1](../../../general/goodcard-studio/assets/D0E7bZwIXoWmuYxjncNcWazenDc.png)

![DPI setting 2](../../../general/goodcard-studio/assets/IwEbbHurwoD4NXxqUU7c6w0OnHd.jpg)

## File fails to load

> Fix: File → Open only opens `.dxml` files.
> To add an image, use the "Add Image" button on the toolbar, or drag the image into the software.

![File open dialog](../../../general/goodcard-studio/assets/B9w0brkh7oLsISxEFZhc3YPRnDc.png)

![Add image from the toolbar](../../../general/goodcard-studio/assets/XOXWbJRc0oQ4XRxBNyVcdhB4n1c.png)

## Error: database connection error

> Fix: install the database plug-in linked from the software download page: https://dotnet.microsoft.com/download/dotnet-framework/netframework (.NET Framework 4 runtime; database component: https://www.microsoft.com/zh-cn/download/details.aspx?id=21960)

![Database connection error](../../../general/goodcard-studio/assets/P6opbrztvowOW4xrspDcYXUenlg.png)

![Database plug-in installer](../../../general/goodcard-studio/assets/BtoWb1EX5o32wkxE0PMcrywanbh.png)
Choose the Access database plug-in and install it.

## Error: out of memory

> Fix: this occurs during batch printing when memory runs out, and may also show black-and-white or other abnormal print results.
> First compress all background images and photos to JPG, keeping the resolution at 300 dpi (1013\*642) or 600 dpi (2026x1284).
> Limit each print job to the hopper capacity, e.g. 100 cards.

![Out of memory error](../../../general/goodcard-studio/assets/P6KFbGLjeop1IixxiGxcFr9vnKe.png)

![Image settings for memory](../../../general/goodcard-studio/assets/PoZGbZwKIoyZFoxJ8MIciskpngb.png)

![Compress images to JPG](../../../general/goodcard-studio/assets/G4tDbMWEpoONoFxSwYDcnskfnec.png)
Compress all background images and photos to JPG first.

## Error: RPC server is unavailable

> Fix: the Windows print service has stopped, so nothing can be printed — restart the computer to recover the print service.
> The RPC server is a mandatory Windows service; if it is unavailable it is a system problem — reinstall Windows or try another computer, or follow the screenshots to restart the Print Spooler service.

![RPC server error](../../../general/goodcard-studio/assets/O4yBbXhxroMhJpxlsypczceSnzg.png)

![Restart Print Spooler](../../../general/goodcard-studio/assets/Tu05bwoxbojgtzxZ172cHnVWncd.png)
Restart the Print Spooler service.

## Data source error

> Fix: if the sheet was replaced or the path changed, the data cannot be indexed — set the dynamic data source again for every photo and text field in the template.
> **Do not save the template with the database attached where possible — or keep a separate copy of the template without the database.**
> If a database connection error appears, check that the database plug-in is installed: https://dotnet.microsoft.com/download/dotnet-framework/netframework (.NET Framework 4 runtime; database component: https://www.microsoft.com/zh-cn/download/details.aspx?id=21960)

![Data source error 1](../../../general/goodcard-studio/assets/KVmebIfW6o8k3XxBY5ocNNxMnMc.png)

![Data source error 2](../../../general/goodcard-studio/assets/ZafZb8vOCoIx34xIdkUc3aFpnWh.png)

## Software crashes when connecting a database

> Fix: the database plug-in version is incompatible. Uninstall the old plug-in in Control Panel and install this version:
> https://dotnet.microsoft.com/download/dotnet-framework/netframework (.NET Framework 4 runtime; database component: https://www.microsoft.com/zh-cn/download/details.aspx?id=21960)

![Database plug-in version 1](../../../general/goodcard-studio/assets/C0vTbd6MOok7HBx0p0Pc6DnQn4e.png)

![Database plug-in version 2](../../../general/goodcard-studio/assets/ZBIKbSd7voOyJBxELG8cTbugnte.png)
Choose the Access database plug-in and install it.

## Printer reports a magnetic stripe encoding error

> Cause: the print job received by the printer contains magnetic-stripe encoding data, but the magnetic encoding function is not enabled.
> Fix: check whether a magnetic-stripe encoding job was ticked when printing; if the settings are correct, change the encoding characters in the driver to other characters.

Check whether the output text contains the following data:
`~1,`
`~2,`
`~3,`

![Magnetic encoding error 1](../../../general/goodcard-studio/assets/MoxZbETMrofyuexmr6ecy2v3nie.png)
![Magnetic encoding error 2](../../../general/goodcard-studio/assets/IGYfbPmTboG2C1xrSY6cT5I4nKe.png)

![Magnetic encoding error 3](../../../general/goodcard-studio/assets/JxStbaKyJoISblx2fIMc9dlmngb.png)

## Print quality issues summary

> Text is unclear when the font itself is thin (e.g. SimSun), or when text is printed as an image — both give blurry text and weak black.

![Thin font example](../../../general/goodcard-studio/assets/DAHybhJ0OoVSc8xbU99cxzjanOg.png)
SimSun text is not full-bodied and has low resolution — bold it or switch to another font, e.g. Source Han Sans or Source Han Serif.

![Text printed as image](../../../general/goodcard-studio/assets/HwtQbfiCToy60pxazb7cLipun7c.png)
Text printed as an image — output it as text instead.

> Barcode or QR code shows "Error" or cannot be scanned

![Barcode error](../../../general/goodcard-studio/assets/GCSqbXwqyoruDvxqdQXc6myEnCg.png)
The barcode or QR code area is too small to display the data completely — enlarge the area. (A barcode adapts its size to the amount of data: the more data, the denser the code, and beyond a certain density it fails unless the area is enlarged.)

![Barcode too small](../../../general/goodcard-studio/assets/C1JFbqKf7o8aMxxrkQvcJGoun8e.png)
The area is too small to render the data completely, so it cannot be scanned — enlarge the area. (Barcodes and QR codes need more space as data grows; in a small area the data is squeezed densely. A monitor is 1920\*1080 while a card prints at 86\*54, so data must be laid out at the real print size.)

**Barcode character sets**
Character set: 1D barcodes (e.g. EAN, UPC) usually support digits only. Code 128 and Code 39 support a wider character set (letters and special characters). 2D codes (e.g. QR Code, PDF417) support all ASCII characters and Chinese characters.
Length: EAN and UPC have fixed lengths; Code 128 and Code 39 are variable-length. 2D codes hold much more data and are flexible in length.
Checksums: 1D barcodes usually use a simple check digit (e.g. EAN, UPC); 2D codes use complex error correction (e.g. Reed-Solomon) with higher fault tolerance.
Use cases: 1D barcodes suit simple data (e.g. product IDs); 2D codes suit complex data (e.g. payments, identity verification, logistics).

**QR code formats**
Character set: all common 2D formats support digits, letters, Chinese characters and special characters; the exact range may vary slightly by standard implementation.
Capacity: QR Code and PDF417 have large capacity for complex information. Data Matrix and Aztec Code are medium capacity but suit miniaturised applications. MaxiCode has small capacity but its fixed size suits specific scenarios.
Error correction: QR Code offers four levels (L, M, Q, H). Data Matrix uses the ECC 200 standard with high fault tolerance. Aztec Code and PDF417 support multiple correction levels. MaxiCode has a built-in fixed correction scheme designed for logistics.
Features and use cases: QR Code is the most universal 2D code (payments, advertising, URLs). PDF417 suits large data (identity documents, logistics, air tickets). Data Matrix is small and suits tiny items (pharmaceuticals, electronics). Aztec Code needs no quiet zone and suits space-constrained uses (transit tickets). MaxiCode is fixed-size and designed for logistics (parcel tracking).

> Card quality issues summary

⚠️ **Most of the print problems caused by card quality below can be solved by using genuine Gudecard cards. Gudecard cards are produced under a strict ISO quality management system and are closely matched to the characteristics of card printers.**

![Card quality 1](../../../general/goodcard-studio/assets/BbskbbewXoeDogxbfnbcC68unPb.png)

**Gudecard PVC IC chip card: 99% yield in a 100-card continuous double-sided printing test, with no card quality defects among the good cards.**

![Card quality 2](../../../general/goodcard-studio/assets/KNvKbCqwGoTJJjxnMIxckfErnqd.png)
![Card quality 3](../../../general/goodcard-studio/assets/UNvKbKyXFopQXjxm4wUcZhYPn9c.png)

⚠️ **1. Insufficient card toughness causes white edges**
**(Dye-sublimation printing uses heat; cards must withstand a certain temperature or they deform.)**

![White edges on card](../../../general/goodcard-studio/assets/JkcYbD9azoxeJ5xRP9ncckpjn2e.png)

⚠️ **2. White dots / exposed white / chip-area defects**
**(Caused by an uneven card surface or an uneven chip — production yield does not meet the standard.)**

![White dots on card](../../../general/goodcard-studio/assets/IHL1byffKoJY3nxHOMBcKKsBndd.png)

⚠️ **3. Jagged card edges**
**(Caused by an uneven die-cut edge — production yield does not meet the standard.)**

![Jagged card edge](../../../general/goodcard-studio/assets/D3UIbDyfoovhYkx0ftEcX17Pnsb.png)

⚠️ **4. Adhesive-back card printing issues (ghosting / glue overflow / defects)**

![Adhesive-back card issues](../../../general/goodcard-studio/assets/JM6cbS8qaoUHSuxuODzcUDPAnNc.png)

**Using adhesive-back cards**
**1. Standard PVC adhesive-back cards are special cards with a reusable base card; their theoretical print yield is about 70% compared with standard cards, and this figure is not a quality guarantee. If you need adhesive-back printing, prefer 3M adhesive-back cards with a theoretical yield of up to 90% and better compatibility and stability.**
**2. If you choose standard adhesive-back cards, understand the card-loss risk first. All yields are theoretical references; actual results depend on ambient temperature, storage and printer compatibility. We do not warrant print quality, finished yield or long-term stability of adhesive-back cards — run a sample test first.**
**3. Adhesive materials easily leave glue residue and dust; to raise yield and reduce failures, clean the card path frequently and deeply — poor routine cleaning directly causes bad prints and card jams.**

⚠️ **5. Dust and fluff trapped during printing**
**(Dust, fluff and other impurities on the printed card.)**

![Dust on card 1](../../../general/goodcard-studio/assets/S774bubBboGIXNxRle0ccxgEnFe.png)
![Dust on card 2](../../../general/goodcard-studio/assets/MMHGbGPQyov2TKx07cxcMKLynRc.png)

**Solution:**
**1. Check that the printer cleaning roller is properly installed and whether it needs replacing (the cleaning roller is the main dust filter for cards).**
**2. Check that the cards in the hopper are clean and uncontaminated (loading cards one by one or after they have been scattered makes it easy for airborne fluff to settle on them).**
**3. Check whether the card path needs a thorough clean (normally clean the printer after each ribbon — cleaning also cleans the card path — but after long use or high volume a deep clean of the card path is needed).**

---