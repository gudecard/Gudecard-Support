---
id: en/gxm/xr260d-k/faq
title: X Series FAQ
series: gxm
model: XR260D_K
type: faq
version: v1.0
applies_to: [XR260D_K]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/xr260d-k/faq.md
---

# X Series FAQ

## 05-series colour ribbon faults

> 05:00, 05:01, 05:02, 05:03 ribbon-break faults:
> **Usually caused by an obstruction while the card is moving; occasionally caused by the printhead overheating and melting the ribbon, or by the print margin exceeding the card (clean cut).**

Solution:
1. Check the machine state: ① are the orange/blue cleaning rollers properly seated; ② is there broken ribbon residue around the rollers; ③ do the middle drive rollers need cleaning; ④ is the ribbon spacer missing; ⑤ **is the cleaning roller too tacky** (for a genuine cleaning roller, check its tack — if very tacky, spray a little alcohol to reduce tack; it drops into the normal range after some use); ⑥ confirm the ribbon is genuine and try a new ribbon **(the box carries the Gudecard logo for genuine ribbons; ribbon version 5, or a ribbon whose take-up end was cut off, will most likely cause this fault)**; ⑦ upgrade the firmware; ⑧ upgrade to the latest driver.
2. If the fault persists, the ribbon motor resistance may be too high — return the machine to replace the ribbon motor.
3. Rarely, printhead energy and margins must be adjusted (common on older 260 units; new units rarely show this). Punched cards also trigger this fault — rotate them 180° to avoid the sensor area when printing.

![05 colour ribbon fault 1](../../../gxm/xr260d-k/assets/ASOcbtziCoM83NxWbSZc4CHbn7g.png)

## 05-series mono ribbon faults

> 05:00, 05:01, 05:02, 05:03, 05:07 ribbon-break faults:
> **The ribbon is sucked into or sticks to the cleaning roller during printing — most likely because the cleaning roller is too tacky.**

Solution:
X-series mono ribbons have no chip. When handling the fault note the following:
1. The procedure is basically the same as for 05-series colour ribbon faults, but the first-generation units cannot run FCL ribbon verification on chip-less mono ribbons; the MK2 platform can run Calibrate verification.
2. **Cleaning roller too tacky** (for a genuine roller, check its tack — if very tacky, spray a little alcohol to reduce it; the tack drops into the normal range after some use).

![Mono ribbon fault](../../../gxm/xr260d-k/assets/KjhAbqofmo53A5xS84dcqj5kn3c.png)

## Ribbon not recognised

> Ribbon is not recognised and only one colour prints (firmware info shows MA1000K black ribbon; a colour ribbon without a detected chip also shows MA1000K).

Solution:
1. Diagnosis: find the ribbon information under Printer Status or Firmware Info to confirm the ribbon model. If it shows MA1000K while a colour ribbon is loaded: ① ribbon chip damaged — try another ribbon roll; ② RFID board hardware fault.
2. Confirmation: ① RFID board damaged or displaced; ② mainboard fault; ③ cable between mainboard and RFID board faulty.
3. Handling: a hardware engineer must take over — return the machine for inspection.

![Ribbon not recognised](../../../gxm/xr260d-k/assets/L8gMbAwCPonSeNxEBPNcdNwtnUe.png)

## Colour misregistration

> Ghosting, misalignment or offset colours in the print.

Solution:
1. Clean the printer, focusing on the middle drive rollers;
2. Also clean the ribbon sensor;
3. Upgrade to the latest firmware;
4. Run ribbon calibration;
5. If calibration cannot complete, replace the ribbon sensor.

![Colour misregistration 1](../../../gxm/xr260d-k/assets/SdLkbBKm3oxSWzxp5ONcRR2SnIf.png)
![Colour misregistration 2](../../../gxm/xr260d-k/assets/P04nbKBCtoeNG7xI7Llcgqs8nOf.png)
![Colour misregistration 3](../../../gxm/xr260d-k/assets/F5HnbJFdMoGWXMx80d9c649Ln4d.png)

## White along the long edge

> The side/long edge of the printed card is white and the print is incomplete.

Solution:
1. Check that the ribbon is seated correctly and not wrinkled or curled at the edge — straighten and reload it, then print again;
2. The card's heat resistance is insufficient: one side deforms slightly during printing, so the printhead cannot fully contact the card on the second side.

![White long edge](../../../gxm/xr260d-k/assets/K9oEbD6proWQiGx0h6mc13RKnDe.png)

## Jagged card edges

> Irregular white defects on the card edge, at a similar position on every card.

Solution:
Lower the printhead energy and check whether the defect remains. If it remains, check that the cleaning assembly is properly seated and that the ribbon is wound evenly.

![Jagged card edge](../../../gxm/xr260d-k/assets/VRDub25oTokO7Vx08RXcmQDEnXL.png)

## Ribbon sticking / card stuck

> The ribbon sticks during printing: error 08:14 or card jam, or a drive error such as a card stuck at the middle rollers.

Solution:
If the internal test page prints reliably, the machine itself is probably fine — the cause may be the driver or the design file. If the internal test page shows the same problem, remove the hopper, open the top cover, mask the top-cover sensor and run SOAK TEST to watch the card move through the machine. If the card moves normally, the ribbon drive is the likely cause; if card movement is abnormal, clean the printer thoroughly — otherwise the machine may need returning for repair.

![Ribbon sticking](../../../gxm/xr260d-k/assets/GjkQbirIKoIP3YxWvyjcN4kUnpd.png)

## Uneven card colour

> Printhead angle adjustment — the colour at the start and end of a card is uneven, most visible in monochrome printing.

Solution: printhead angle adjustment.
① Hardware adjustment of the printhead: always power off the printer before adjusting and follow the video guidance to avoid damaging the printhead.
② RAMP value: only for older 160/260 units — use the ID_Card_Printer_Support_Utility tool and enter RAMP 100.

![Uneven colour 1](../../../gxm/xr260d-k/assets/JrbbbIkF8ow9Zlx7fYZcN1zdnvb.png)
![Uneven colour 2](../../../gxm/xr260d-k/assets/P8jPbCP8jo5whaxL5locfPQxn4b.png)

## First card prints black and white

> From sleep or right after power-on, the first colour job prints in black and white.
> **The machine needs time to self-test after start-up; printing during the self-test usually produces a black-and-white card.**

Solution:
Wait for the self-test to finish and the printer model to appear on the screen before sending the job; or disable auto-sleep / set a longer sleep timeout.

![First card black and white 1](../../../gxm/xr260d-k/assets/MqeubJoJgop209xUsrBcTXhoncd.png)
![First card black and white 2](../../../gxm/xr260d-k/assets/DY6wbB2rhok9kvxXK9ncDkmHnjb.png)

## Ribbon melt-through

> Abnormal printing with intermittent ribbon melt-through caused by printhead overheating.

Solution:
① Listen to the printhead cooling fan for abnormal noise or stopping; if it sounds and spins normally the fan is fine;
② Check whether the printhead cable is loose — unplug and re-plug it.

![Ribbon melt-through 1](../../../gxm/xr260d-k/assets/TCeobjZ8JoiDBJxEeSQcNrDqn9W.png)
![Ribbon melt-through 2](../../../gxm/xr260d-k/assets/AV9LbHtHYoujuzxHNvKcH5VgnAd.png)

## Colour cast on white background

> White background prints with colour cast or bleeding.

Solution:
① Update to the latest driver and firmware;
② Make sure the card is clean and free of fingerprints or sweat stains;
③ Make sure the image background is pure white with no other colours.

![White background colour cast](../../../gxm/xr260d-k/assets/OehNb41A3oMuH7xkYAMciq3ynwf.png)

## Half-grid ribbon: missing text

> With a half-grid ribbon, text is missing — only in portrait printing (only the image area prints).

Solution:
Install the dedicated driver version for half-grid ribbons. This is a driver bug that only appears when printing portrait files; reinstalling the dedicated driver version fixes it.

![Half-grid ribbon driver](../../../gxm/xr260d-k/assets/PQEwb2u82ol8wlxudZMcue2an4g.png)

Download: https://github.com/gudecard/Gudecard-Support/releases/download/driver-xr260d-k-v3.1.3.1099/XR260D-K_Backup_Driver_v3.1.2.1096_MPD-3042_half_grid_test.zip

![Half-grid ribbon text 2](../../../gxm/xr260d-k/assets/EZzZbQ784oX09wxecr4cefFgnvb.png)

## Background pattern prints faintly

> An XR260D cannot print pictures with complex background patterns.

Solution:
In the driver's image colour correction choose Relative Colorimetric. If still faint, raise the printhead energy to 55 or 65.

![Background pattern 1](../../../gxm/xr260d-k/assets/WCAPbQR0doQwXBxOSOVcwrGFnoe.png)
![Background pattern 2](../../../gxm/xr260d-k/assets/GXI6bMCAeogrKVxHB5QcRJ2Knxd.png)

## Jagged edges / bright spots on the card edge

> The XR260D prints jagged colour patches and bright spots on the card edge.

Solution:
After ruling out card and machine problems, check whether the image contains complex patterns or uneven, dirty-looking colour patches (e.g. a very dirty photographed surface). If so: 1) lower the printhead energy YMC in the driver; 2) lower the printhead power via the "Generation 2 Printer Dealer Tool" (this also helps when printed colours are too dark).

![Edge jagged/bright spots 1](../../../gxm/xr260d-k/assets/IyqMbX9xVoArrkxqEEGcfvnsntg.png)
![Edge jagged/bright spots 2](../../../gxm/xr260d-k/assets/Nl6obTAXyoG9WNxRbfqcm0Uxnpb.png)

## Card edge laminate jagged / incomplete

> With a half-grid ribbon, the laminate on the card edge is jagged or incomplete.

Solution:
Install this driver version:
X_MA_v3.1.3.1099 [MPD-3190]\[#1\] (dedicated for jagged edges with half-grid ribbon printing)
Download: https://github.com/gudecard/Gudecard-Support/releases/download/driver-xr260d-k-v3.1.3.1099/XR260D-K_Backup_Driver_v3.1.3.1099_MPD-3190_half_grid.zip
This driver improves print speed but only works when printing through the driver — internal test pages will still show jaggies until a firmware update.

![Half-grid laminate 1](../../../gxm/xr260d-k/assets/KHL6b7yyBojuPkxZEWgcp7imnmh.png)
![Half-grid laminate 2](../../../gxm/xr260d-k/assets/P2NybLMoyoGklqxiWcNcakVTnef.png)

## Colour streaks in the print

> Scratch-shaped colour streaks on the card.

Solution:
Check whether the ribbon is skewed or curled at the edge — remove, straighten and reload it, then print again. If streaks remain, lower the printhead power.

![Colour streaks](../../../gxm/xr260d-k/assets/SFAAbbEmToqSaexftLDc1rJpnKh.png)

## Abnormal ribbon-remaining detection

> XR260D ribbon detection error: every ribbon reports "out of ribbon" when it is nearly finished but still has some remaining (and the ribbon is not broken and has ample remaining length).

Solution:
Check the four grooves holding the ribbon spool shafts for white plastic wear debris and clean them out.

![Ribbon remaining detection](../../../gxm/xr260d-k/assets/QSH0bwYhzoR7Y1xwbZJcegxQnog.png)

## SENSOR ERROR 12:03

> The XR260D reports 12:03 right after power-on or during printing, and also after feeding a card in soak test.

Solution:
Enter test mode on the printer screen and read the front/rear and middle sensor readings to locate the fault, then clean the sensor. If the error remains after cleaning, the sensor may be faulty and needs replacing.

![Sensor error 12:03](../../../gxm/xr260d-k/assets/DVJsbi0nIo96naxj4zMcsLIlnKf.png)

## Ribbon breaks right at the start of printing

> The ribbon breaks as soon as the card enters the card path.

Solution:
Open the top cover and check where the card is when the ribbon broke. If the yellow ribbon is just being picked up and the card has just entered the card path, the printhead start edge is too far forward — increase the start edge in the tool or driver. If the yellow ribbon sticks behind the card, the printhead end edge is too far back — decrease the end edge in the tool or driver.

![Ribbon break at start 1](../../../gxm/xr260d-k/assets/OiRgbZEdqoTHMMxjBQjcsMhLnuf.png)
![Ribbon break at start 2](../../../gxm/xr260d-k/assets/BhNebuosOoisFXxDIuWcdYFhnrb.png)

## There is no magnetic encoder in this printer — code 23:00

> The printer has no magnetic-stripe encoding module installed, but it received a magnetic job or the print job triggered magnetic encoding characters.

Solution:
1. Check whether a magnetic encoding job was ticked when printing;
2. Change the driver's magnetic trigger characters to an uncommon character.

![No magnetic encoder 1](../../../gxm/xr260d-k/assets/Rfkjb1hbYo7OC3xB2d9cs37KnEX.png)
![No magnetic encoder 2](../../../gxm/xr260d-k/assets/Puo8bx5qho22dexGiKBcZRGln4b.png)

## MAG VERIFY FAIL 30:00

> Error 30:00: magnetic stripe data error.

Solution:
For magnetic writing choose the correct encoding settings and check the transmitted magnetic data format, otherwise error 30:00 occurs. Correct format (tracks \~1, \~2, \~3):
\~1,%ABC123?
\~2,;ABC123?
\~3,;ABC123?
If the format is correct, run the magnetic encoding test on the printer screen; if it still fails, the magnetic module may be faulty.
Steps: Menu → Encoding → Mag test → ISO

![Mag verify fail 1](../../../gxm/xr260d-k/assets/Yr6Tbe8Dboqs8Vx6YFTc44JbnUg.png)
![Mag verify fail 2](../../../gxm/xr260d-k/assets/PkQybINDgo15vBxUDpmcnrbfnug.png)