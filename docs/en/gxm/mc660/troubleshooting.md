---
id: en/gxm/mc660/troubleshooting
title: MC660 Series Troubleshooting
series: gxm
model: MC660
type: troubleshooting
version: v1.0
applies_to: [MC660]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/mc660/troubleshooting.md
---

# MC660 Series Troubleshooting

## The transfer film is reused when printing — it may have been wound onto an already used position during installation

> Fix: wind the transfer film a few turns onto the black spool.

![Transfer film example](../../../gxm/mc660/assets/Teovbt1fcoDVdRxAxQ1ct5yUnLc.jpg)
Print problem example

## White border on the print

> Fix: for a landscape template set the height to 55.2 mm; for a portrait template set the width to 55.2 mm.

![White border](../../../gxm/mc660/assets/WvaQbUIFdo88g1x2QBFch6jzned.png)

## The back side prints reversed

> Fix: go to Printer Properties → Preferences and rotate the back-side print.

![Back side reversed](../../../gxm/mc660/assets/DJOrbFKBsoSi1DxKyvccYUqvn0c.png)

## The transfer film did not fully transfer onto the card

> Fix: go to the driver tools, raise the transfer temperature and lower the speed.

![Transfer incomplete example](../../../gxm/mc660/assets/J1sRb2mYDobYGGxH0xMcD2DqnEg.png)
Print problem example

![Driver tool settings 1](../../../gxm/mc660/assets/HOwqbhZ8koumBqxEznEcIlICnsf.png)
![Driver tool settings 2](../../../gxm/mc660/assets/N8dibtmY6ozWfdxfuapc9E2enTd.png)
Driver tool setting steps

## UV / SC printing problems

> Fix: anti-counterfeiting images must be .BMP white-on-black bitmaps.
> Note: when printing with a UV ribbon, untick "YMC and UV on the same film panel"; otherwise the anti-counterfeiting pattern shows directly on the card surface — a UV pattern is only visible under fluorescent light. SC ribbon is unaffected and can leave this option ticked.

![Wrong print](../../../gxm/mc660/assets/M3RkbPsxCoSIqxxNYzrcvB14nsd.jpg)
Wrong print: result with "YMC and UV on the same film panel" unticked

![Correct print](../../../gxm/mc660/assets/HTaLbSwcRoTVrWxrCSEcfuLEnah.jpg)
Correct print: result with "YMC and UV on the same film panel" ticked

## UV / SC ribbon printing only the anti-counterfeiting blank: the same YMCKO panel set is reused and prints after the second card have no anti-counterfeiting effect, only marks

> Fix — method 1: add a small coloured dot in an inconspicuous place of the card template, then print — the anti-counterfeiting effect works normally.
> Fix — method 2: after the first pearl print, print any colour of YMCK once to consume one panel set, then start a fresh YMCKO set to print pearl.

![Wrong print: same YMCKO set](../../../gxm/mc660/assets/EEvWbZuLBoz2k4xnGVscyUVfnFb.jpg)
Wrong print: result of a second print with the same YMCKO panel set

![Correct print: new YMCKO set](../../../gxm/mc660/assets/Aedmb8hlWowur2xYLnNc8AUknAf.jpg)
Correct print: result with a new YMCKO panel set

## Off-colour on the card's long edge

> Fix: adjust the colour vertical offset in the driver tools;
> if the off-colour appears on the right side of the card, decrease the colour vertical offset; otherwise increase it.

![Long edge off-colour example](../../../gxm/mc660/assets/HYHsbOODhoymzsxN8eKczSxrngb.png)
Problem example

![Colour vertical offset](../../../gxm/mc660/assets/RmWebSxF4omTxJxN2vnctQLsnyc.png)
Colour vertical offset