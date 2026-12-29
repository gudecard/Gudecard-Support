---
id: en/gxm/gs200-pro/faq
title: G Series FAQ
series: gxm
model: GS200_PRO
type: faq
version: v1.0
applies_to: [GS200_PRO]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/gs200-pro/faq.md
---

# G Series FAQ

## Card-feed scale setting

> One print job feeds two cards and causes a machine fault.

Solution:
Adjust the card-feed scale manually — try pushing two cards in at the same time; if two cards cannot be pushed in, the setting is correct, otherwise two cards may be fed.

## Print position correction

> The printed card has a large white border (a slight white border is normal).

Solution:
**L is the start edge, T is the end edge, S is the top/bottom margin (values within ±1–3; confirm with the internal test page).**
**If the internal test page prints past the card edge, set at least 0.5 mm margin at both the start and end edges — otherwise the ribbon is very likely to break during printing.**

![Print position correction](../../../gxm/gs200-pro/assets/OaJdbDD8hobL0Ox6xi7cdNo5nbh.png)

## Network connection

> No reaction after installing the printer over the network.

Solution:
Make sure the printer IP is correct. After installing the network driver, the printer port number must be set to **5352** for normal use.

![Network port 5352](../../../gxm/gs200-pro/assets/S3Waba5gEoDFNqxmNL9cacTdnu5.png)

## Ribbon error 48

> Persistent Ribbon error: 48.

Solution:
1. The ribbon is broken — tape it with clear tape and reload it;
2. Calibrate the ribbon lamp;
3. Check the flat cable and the core board.

![Ribbon error 48](../../../gxm/gs200-pro/assets/XGc1bGFbxoZKtbx6tEcc5tDxnqf.png)

## Print position offset

> The print is not full-bleed; compared with the original image it looks cropped.

Solution:
Set the template size to 85.7\*54 mm.

![Print position offset](../../../gxm/gs200-pro/assets/OEDabps0Tot9rvxY948c1zTYnft.png)

## Card jam 15

> Error Card jam 15 persists even after cleaning the P2 sensor.

Solution:
Open the machine cover, unplug and re-seat the core board, and unplug/re-plug both ends of the P2 sensor flat cable.

## Jagged edges or scratches on the card's long edge

> Scratches or jaggies usually appear when printing dark full-bleed templates.

Solution:
Use the Seaory tool to lower the printhead voltage by 5 steps and test — if printing improves, keep lowering.

![Long edge scratches 1](../../../gxm/gs200-pro/assets/NrOgb0G8yosyESx7qr7cs7MBnRg.png)
![Long edge scratches 2](../../../gxm/gs200-pro/assets/JcU9bVnRZopMRUxXjgMchoN2npg.png)

![Long edge scratches 3](../../../gxm/gs200-pro/assets/FQvebtW2zoagXrx37cUcWf1onqh.png)