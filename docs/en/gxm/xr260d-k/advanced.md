---
id: en/gxm/xr260d-k/advanced
title: XR260D_K Series Advanced Guide
series: gxm
model: XR260D_K
type: advanced
version: v1.0
applies_to: [XR260D_K]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/xr260d-k/advanced.md
---

# Advanced Driver Guide

### Checking Printer Status

> **GoodCard software → Print → Printer Properties → Preferences → Printer Status**

![Printer status](../../../gxm/xr260d-k/assets/K4Z1bQtndogZNHxIOWacNnhbnre.png)

### Hologram Watermark (HoloKote) Function

> **GoodCard software → Print → Printer Properties → Preferences → Card Front / Card Back**

![HoloKote watermark](../../../gxm/xr260d-k/assets/C9gNb30viop9MBxpTDHcKZmnnwI.png)

### Print Image Colour Optimisation

> **GoodCard software → Print → Printer Properties → Preferences → Image**

![Colour optimisation 1](../../../gxm/xr260d-k/assets/Nh3NbG6ucogjT7xvDokcjdlbn9f.png)

![Colour optimisation 2](../../../gxm/xr260d-k/assets/Jb6TbnuqcomdWmxE1phcOZewnPp.png)

### Halftone Colour Settings

> **GoodCard software → Print → Printer Properties → Preferences → Image**

![Halftone settings](../../../gxm/xr260d-k/assets/PVS5bc5zgov6JZxkb8Oc5rWGn1b.png)

### Print Area Settings

#### Colour Designated Correction Area

> **This setting is normally used when an image needs two colour corrections — for example saturated rendering overall and absolute colorimetric for a local area. (Saturation makes backgrounds vivid but over-saturates portraits; specifying absolute colorimetric for the portrait area solves this perfectly.) Standard card size 86.1\*54.4 mm = 1016\*642 px.**

![Colour designated correction area](../../../gxm/xr260d-k/assets/W4HubozEpoYrM4xvUQtcdH1mnWh.png)

#### Pure Black Print Area

> **Normally used when text is merged into a picture and cannot print as pure black — apply this mode as an emergency correction. Note that this correction forces black printing in the specified area (including colour information), and low-resolution text in the image will show jaggies. For long-term use, insert text separately as text objects — vector text prints at the highest sharpness. Standard card size 86.1\*54.4 mm = 1016\*642 px.**

![Pure black print area](../../../gxm/xr260d-k/assets/GWCabS1ZRo07aXxKR1gcqTi4nYc.png)

#### Protective Layer Print Area

> **Normally used for rewriteable / visual cards: exclude a specified area from the protective layer so colour printing does not erase the rewritable information there. Standard card size 86.1\*54.4 mm = 1016\*642 px.**

![Protective layer print area](../../../gxm/xr260d-k/assets/Y6R0bfE5lokjLTxVT7EcwTtCnQb.png)

### Print Margin Adjustment

> **GoodCard software → Print → Printer Properties → Tools**

![Print margin adjustment](../../../gxm/xr260d-k/assets/GQXhbytGkoGrRex14AgcuQDZnBg.png)

### Magnetic Stripe Encoding Settings

> **GoodCard software → Print → Printer Properties → Preferences → Encoding**
> Note the encoding format output by the software: \~1, \~2, \~3 stand for the three magnetic tracks:
> \~1,%ABC123?         \~2,;ABC123?            \~3,;ABC123?

**Driver preferences**
Make sure to select the encoding property that matches your magnetic card, otherwise reading/writing will fail and report an error.

![Magnetic encoding settings](../../../gxm/xr260d-k/assets/HL1SbL2wKoJ5zxxQEzMcXJOyned.png)

**Magnetic encoding example and debugging**
Most encoding tests can be done quickly in Printer Properties → Encoding.

![Magnetic encoding test](../../../gxm/xr260d-k/assets/Tu9Vbr3M1ofnZVxrk8rctUI3nTf.png)

### Advanced and Rewrite Printing Settings

> **GoodCard software → Print → Printer Properties → Preferences → Advanced**

![Advanced settings](../../../gxm/xr260d-k/assets/Rqlnbp5O7osiK2xmYO6crhWrnRd.png)

### Restoring Driver Factory Defaults

> **GoodCard software → Print → Printer Properties → Preferences → Save**

![Restore factory defaults](../../../gxm/xr260d-k/assets/HX50bDbuJoYyTnxfbbGc695Nn7e.png)

## Network Driver Installation Guide

**① First connect the printer by USB and install the driver.**

**Open Control Panel → Printer Properties → Tools → Network Configuration and assign an IP address to the printer.**

![Network configuration 1](../../../gxm/xr260d-k/assets/BpCtb4bfhoi1uRxZPOjcXwLQn8T.png)
![Network configuration 2](../../../gxm/xr260d-k/assets/IAWNb8hJko7DY8xNFhycEBr1nEg.png)

**Give the printer a fixed IP address so it can be used reliably over the network.**

**② After setting the IP, connect the printer with a network cable.**

**Open Control Panel → Printers and Devices, right-click XR260D → Printer Properties → Ports → Add Port.**

![Ports tab](../../../gxm/xr260d-k/assets/WxGFbFclronOYDxBr0IciC6en4f.png)
![Add port](../../../gxm/xr260d-k/assets/Kq75bZAVkozbEOxHpPic3djpnde.png)

**Select IP Port and click New Port.**

![Select IP Port](../../../gxm/xr260d-k/assets/XOHTbKAh5otsEMxmD09cqNL4ndg.png)
![New port wizard](../../../gxm/xr260d-k/assets/ZLnob1GZcomfvUxYhOEckIjxnpd.png)
![Port settings](../../../gxm/xr260d-k/assets/SoZUbbvkNotoLNxT3hfcw2jsnAh.png)

**Select Custom.**

![Custom port](../../../gxm/xr260d-k/assets/JaFTbvBDwoyfi9xIo7Zc4W2Zn7c.png)

**③ Switch the printer to the IP port.**

**Change the XR260D printer port to the correct IP port.**

![Select IP port](../../../gxm/xr260d-k/assets/IlPfb3v1io4yZAxCFYEcW3NlnXf.png)

**After these steps the network printer is ready to use.**