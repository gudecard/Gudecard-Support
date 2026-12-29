---
id: en/gxm/gs200-pro/troubleshooting
title: GS200PRO Series Troubleshooting
series: gxm
model: GS200_PRO
type: troubleshooting
version: v1.0
applies_to: [GS200_PRO]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/gs200-pro/troubleshooting.md
---

# GS200PRO Series Troubleshooting

<a id="driver-install"></a>

## Driver Will Not Install

### Antivirus software is running (e.g. 360, Kingsoft, security suites) and blocks the driver install

> Fix: uninstall the antivirus software, uninstall the driver too, reboot and reinstall the driver.

![Antivirus blocking installation](../../../gxm/gs200-pro/assets/JO50bN6hVoFFlfxGcoycHLVUnRh.png)

### A security prompt appears during installation

> Fix: if a Windows security prompt appears, tick "Always trust software from Shenzhen Seaory Technology CO.,LTD." and click Install.

![Windows security prompt](../../../gxm/gs200-pro/assets/MYe4biBlBoVkOmxF2qKcuANsn7n.png)

### No reaction at all when the printer USB is plugged in (no device shown, no sound)

> Fix: try another USB port — including a port used by the mouse or keyboard; if still no reaction, try another USB cable.
> Note: make sure the printer is powered on and showing its standby screen.

### Windows reports a USB port device conflict

> Fix: unplug the printer's USB and power, wait 3 minutes, restart the computer and plug them in again.

### A USB hub is used and the printer is not recognised

> Fix: do not use a USB hub — connect the printer directly to a port on the computer.

### A laptop cannot detect the printer

> Fix: the laptop port may not supply enough power — connect the laptop to mains power and reinstall.

<a id="card-feed-error"></a>

## Card Not Feeding & Machine Card-Feed Error

### Cards stick together due to static electricity, causing feed failure

> Fix: take the cards out of the hopper, fan/loosen them and reload.

### The hopper is packed too full

> Fix: do not fill the hopper completely — leave a little space.

### Only one card was loaded

> Fix: a single card is too light to feed reliably — load more cards or fit the weight block.

### The card-feed scale is set incorrectly

> Fix: at the card-feed position on the back of the machine, set the yellow scale lever to the correct mark for your card thickness.

![Card-feed scale](../../../gxm/gs200-pro/assets/SoIbb3C8PohBECx1Uf7cHUeBnT3.jpg)

### Manual card feed is set

> Fix: open Control Panel, select the GS200PRO printer, right-click Printing Preferences and set the card-feed mode to Auto Feed.

![Card-feed mode](../../../gxm/gs200-pro/assets/Kl0EbC0HCoEEWFxbJ9zcPSZNnKg.png)

### The card is too thick

> Fix: card thickness must not exceed 1.2 mm.

<a id="ribbon-error"></a>

## Ribbon Break & Machine Ribbon Error

How to repair a broken ribbon

### Printing on a card a second time breaks the ribbon

> Fix: remove the ribbon, close the top cover to eject the card, tape the ribbon with clear tape and reload it. **Never print twice on the same card — it will inevitably break the ribbon.**

### The card path is dirty

> Fix: clean the machine with a cleaning card. For places the cleaning card cannot reach, power off the machine and wipe clean with a cotton swab dipped in alcohol.

**Cleaning video (CN): [GS200PRO Cleaning CN.mp4](https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0/GS200PRO-Cleaning-CN.mp4)**

**English video: [GS200PRO Cleaning EN.mp4](https://github.com/gudecard/Gudecard-Support/releases/download/tutorials-v1.0/GS200PRO-Cleaning-EN.mp4)**

### Card jam breaks the ribbon (printer screen shows card jam)

> Fix: remove the ribbon, close the top cover and follow the screen prompt to eject the card; if it cannot eject automatically, remove it manually. Tape the ribbon with clear tape and reload it.

### A non-original power adapter is used

> Fix: always use the original power adapter for the printer to work properly.

![Original power adapter](../../../gxm/gs200-pro/assets/VDx8bcb2JoGUBqxLh59cFy8OnOh.jpg)
Original power adapter

### Card quality problem

> Fix: test print with a Gudecard card. If it prints normally, the card quality was the cause.

![Card quality problem](../../../gxm/gs200-pro/assets/LfOPbuCjwoUyOWxTFwAcvrMpnbj.png)

### Ribbon problem

> Fix: try a new ribbon roll. If printing is normal, the old ribbon was probably damaged.

### Ribbon sensor needs calibration / printed colours are shifted

> Fix: remove the ribbon, then go to Printing Preferences → Tools → Calibrate Ribbon Lamp, and test print after calibration succeeds.

![Calibrate ribbon](../../../gxm/gs200-pro/assets/OuTzb7cG8oM0uvxYYsqc60mWnic.png)

## Two cards are fed at once

> Fix: adjust the card-feed scale manually — try pushing two cards in at the same time; if two cards cannot be pushed in, the setting is correct. Otherwise two cards may be fed, causing a card jam and a broken ribbon.