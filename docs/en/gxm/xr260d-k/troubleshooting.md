---
id: en/gxm/xr260d-k/troubleshooting
title: XR260D_K Series Troubleshooting
series: gxm
model: XR260D_K
type: troubleshooting
version: v1.0
applies_to: [XR260D_K]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/xr260d-k/troubleshooting.md
---

# XR260D_K Series Troubleshooting

<a id="driver-install"></a>

## Driver Will Not Install

### Antivirus software is running (e.g. 360, Kingsoft, security suites) and blocks the driver install

> Fix: uninstall the antivirus software, uninstall the driver too, reboot and reinstall the driver.

![Antivirus blocking installation](../../../gxm/xr260d-k/assets/XhqBbwUvaoQ9uexGlQgcRXGXnzc.png)

### The printer sits under "Other devices" and the driver is not installed automatically (typical on Windows 7 and XP)

> Fix: check Device Manager → Other devices for a printer. If present, download the **manual-install driver version** and point to the driver manually following the guide.
> Driver download: https://github.com/gudecard/Gudecard-Support/releases/download/driver-xr260d-k-v3.1.3.1099/XR260D-K_Win_Driver_v3.1.3.1099_MPD-3209_win10_win11.zip

![Other devices in Device Manager](../../../gxm/xr260d-k/assets/TXfDbOjEdog6I7xynBLc4ZYBn1g.png)

![Manual driver installation](../../../gxm/xr260d-k/assets/DXg1bkRkUodbYuxj0uWcXJTfnxf.jpg)

### The operating system is too old for the latest driver (installer reports an error)

> Fix: install the backup driver version 3.0.1.966.

![Unsupported OS error](../../../gxm/xr260d-k/assets/OWRbbNv5XoLt82xDlUScPuDknGm.png)

![Backup driver version](../../../gxm/xr260d-k/assets/XvwYbBPmtoxvrVxSxZscIpHNnkf.png)

![Backup driver install](../../../gxm/xr260d-k/assets/R0tQbWmBpoJGrjxkZpqcYz7XnEb.png)

### The USB cable was connected before installing the driver, so the driver fails to install

> Fix: uninstall the driver and reinstall — do not plug in the printer USB until the installer prompts you near the end.

![USB connection prompt](../../../gxm/xr260d-k/assets/OLDOb3YB9oGH1wxdy7Fcxa6Zn5c.png)

### No reaction at all when the printer USB is plugged in (no device shown, no sound)

> Fix: try another USB port — including a port used by the mouse or keyboard; if still no reaction, try another USB cable.
> Note: make sure the printer is powered on and showing its standby screen.

### Windows reports a USB port device conflict

> Fix: unplug the printer's USB and power, wait 3 minutes, restart the computer and plug them in again.

### A USB hub is used and the printer is not recognised

> Fix: do not use a USB hub — connect the printer directly to a port on the computer.

### A laptop cannot detect the printer

> Fix: the laptop port may not supply enough power — connect the laptop to mains power and reinstall.

<a id="card-feed-0205"></a>

## Card Not Fed from the Hopper & Machine Error 02:05

### Cards stick together due to static electricity, causing feed failure

> Fix: take the cards out of the hopper, fan/loosen them and reload.

### The hopper is packed too full

> Fix: do not fill the hopper completely — leave a little space.

### Only one card was loaded

> Fix: a single card is too light to feed reliably — load more cards and try again.

### Front card-feed mode is enabled (printer screen shows 03:00)

> Fix: disable front card-feed mode following the video method.

### The card-feed roller is dirty or worn

> Fix: clean the card-feed roller following the video method and try again;
> if cards still do not feed, check the roller surface for wear or peeling — a worn roller requires returning the machine to replace the card-feed roller.

Clean the card-feed roller / Worn card-feed roller

### The card is too thick

> Fix: card thickness must not exceed 1.2 mm.

<a id="ribbon-break"></a>

## Ribbon Break & Machine Error Out of Film 05:xx

How to repair a broken ribbon

### Printing on a card a second time breaks the ribbon

> Fix: remove the ribbon, close the top cover to eject the card, tape the ribbon with clear tape and reload it. **Never print twice on the same card — it will inevitably break the ribbon.**

### The card path is dirty

> Fix: clean the machine with a cleaning card. For places the cleaning card cannot reach, power off the machine and wipe clean with a cotton swab dipped in alcohol.

**Cleaning video (CN): [XR260D_K Cleaning CN.mp4](https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0/XR260DK-Cleaning-CN.mp4)**

**English video: [XR260D_K Cleaning EN.mp4](https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0/XR260DK-Cleaning-EN.mp4)**

### The cleaning roller has come out of place

> Fix: re-seat the blue cleaning roller and the orange cleaning roller into their grooves.

![Cleaning roller out of place 1](../../../gxm/xr260d-k/assets/AEzEbeAsoonkepx2TDtcTuuAnbc.png)
![Cleaning roller out of place 2](../../../gxm/xr260d-k/assets/R1CqbPGOaoddL6xQcjXcTzz7nzd.png)
Cleaning roller out of place

![Cleaning roller correct 1](../../../gxm/xr260d-k/assets/GKWlbm8aGohpmJxTD8dcTofan9c.png)
![Cleaning roller correct 2](../../../gxm/xr260d-k/assets/B0mlbByEQo64JTxecBYci5vUn2e.png)
Correct installation

### Card jam breaks the ribbon (printer screen shows Card Jam)

> Fix: remove the ribbon, close the top cover to eject the card, power off the machine, dip a cotton swab in alcohol and wipe the three sensors, then tape the ribbon with clear tape, reload it and test print.

![Card jam sensors](../../../gxm/xr260d-k/assets/S46bbmATXocEG6xOxdOcKLxPnCe.png)

### Ribbon breaks right at the start of printing

> Fix: open the top cover and check where the card is when the ribbon broke. If the yellow ribbon is just being picked up and the card has just entered the card path, the printhead start edge is too far forward — adjust the printhead start edge in the tool or driver. If the yellow ribbon inside the machine sticks behind the card, the printhead end edge is too far back — adjust the printhead end edge in the tool or driver.

### A non-original power adapter is used

> Fix: always use the original power adapter for the printer to work properly.

![Original power adapter](../../../gxm/xr260d-k/assets/YP6SbIHqmoyZNAxPeuWc4Qu7n3g.png)
Original power adapter

### Card quality problem

> Fix: test print with a Gudecard card. If it prints normally, the card quality was the cause.

![Card quality problem](../../../gxm/xr260d-k/assets/McFPbxLrHobZZxxRjE4c2GEbnjd.png)

### Ribbon problem

> Fix: try a new ribbon roll. If printing is normal, the old ribbon was probably damaged.

### The ribbon sensor needs calibration

> Ribbon breaks in the middle of printing and printed colours are wrong.
> Fix: run Soak test and ribbon Calibrate following the video method.

Soak test / Calibrate

### Ribbon wound under the white roller

> Fix: try to pull out the wound ribbon with tweezers; if it cannot be removed, contact a technical engineer to open the machine and clean it.

![Ribbon under white roller 1](../../../gxm/xr260d-k/assets/NJ6mbFMQPoIab1xM7Lkc9dwdnce.png)

![Ribbon under white roller 2](../../../gxm/xr260d-k/assets/NyY0bseeyoJlmcxfMuDcmDU9nTL.png)

## [XR260D_K Series Error Codes](./error-codes.md)