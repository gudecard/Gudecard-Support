---
id: en/gxm/xr260d-k/error-codes
title: XR260D_K Series Error Code Reference
series: gxm
model: XR260D_K
type: reference
version: v1.0
applies_to: [XR260D_K]
last_reviewed: 2026-12-29
review_cycle: 180
source_of_truth: github
supersedes: null
lang: en
translated_from: gxm/xr260d-k/error-codes.md
---

# XR260D_K Series Error Code Reference

> **Applies to:** XR260D & 360K series; XR160 & XR160 PRO; MC300 / MC600 series; MK2 platform

This reference lists the complete printer error codes with the official English reason text.
When an error appears, locate the code below and check the cause. For fix procedures see
[Troubleshooting](./troubleshooting.md) and the [X Series FAQ](./faq.md).

---

## 1: LID_OPENED

#### Error code 1:0

Reason: The lid was opened while the print engine was performing an operation. Close the lid and try again.

#### Error code 1:1

Reason: The lid was open at the point the printer was about to begin a print job. Close the lid and try again.

## 2: OUT_OF_CARDS

#### Error code 2:5

Reason: While feeding a card from the hopper, it took too long for the rear sensor to block.

#### Error code 2:6

Reason: While trying to feed a card from the hopper, it took too long for the front sensor to block.

## 3: NO_HAND_FEED

#### Error code 3:0

Reason: While hand feeding a card, it took too long for the front sensor to block.

#### Error code 3:1

Reason: While hand feeding a card, it took too long for the hopper sensor to detect a card.

## 4: CARD_JAM

#### Error code 4:0

Reason: While moving the card forwards to the front sensor in preparation for placing it in the contactless encoding position, it took too long for the front sensor to block.

#### Error code 4:1

Reason: While moving the card backwards from the front sensor to the contactless encoding position, it took too long for the front sensor to unblock.

#### Error code 4:2

Reason: While feeding a card from the smart encoder to the flipper, it took too long for the smart extract sensor to indicate that the card was free of the encoder.

#### Error code 4:3

Reason: While moving a card from the flipper into the smart encoder, it took too long for the smart insert sensor to trigger.

#### Error code 4:4

Reason: While moving the card from the flipper to the standby position, it took too long for the mid sensor to block.

#### Error code 4:7

Reason: While feeding a card from the hopper, and having seen the card reach the rear sensor, it took too long for the mid sensor to block.

#### Error code 4:8

Reason: While feeding a card from the hopper, and having seen the card reach the mid sensor, it took too long to clear the rear sensor by rewinding the feed motor.

#### Error code 4:9

Reason: While moving the card forwards to feed into the flipper, it took too long for the card's leading edge to block the front sensor.

#### Error code 4:13

Reason: While moving the card from the front sensor to the standby position, it took too long for the front sensor to unblock.

#### Error code 4:14

Reason: While moving the card from the rear sensor to the standby position, it took too long for the rear sensor to unblock.

#### Error code 4:15

Reason: While moving a card from the flipper into the smart encoder, it took too long for the smart extract sensor to trigger. This may mean that there is no encoder actually fitted.

#### Error code 4:16

Reason: While feeding a card past a sensor, and having seen the card reach that sensor, it took too long for the sensor to unblock.

#### Error code 4:17

Reason: While moving the card into position for a printing or encoding operation, it took too long for the reference edge of the card to move in front of the sensor used for positioning. In the case of extended mono prints, this means the mid sensor took too long to block. In other cases, this means it took too long for the rear sensor to unblock.

#### Error code 4:18

Reason: While moving the card into position for a printing or encoding operation, it took took long for the reference edge of the card to move behind the sensor used for positioning. In the case of extended mono prints, this means the mid sensor took too long to unblock. In other cases, this means it took too long for the rear sensor to block.

#### Error code 4:19

Reason: While trying to eject the card, it took too long for the leading edge of the card to block the front sensor.

#### Error code 4:20

Reason: While trying to eject the card, and having seen the leading edge of the card reach the front sensor, it took too long for the front sensor to unblock.

#### Error code 4:21

Reason: While moving the card from the flipper to the standby position, and having seen the card reach the mid sensor, it took too long for the mid sensor to unblock.

#### Error code 4:22

Reason: While trying to feed a card from the hopper, and having seen the card reach the front sensor, it took too long for the front sensor to unblock.

#### Error code 4:23

Reason: While moving the card backwards to feed into the flipper, it took too long for the card to block the mid sensor.

#### Error code 4:24

Reason: While moving the card from the mid sensor to the standby position, it took too long for the mid sensor to unblock.

#### Error code 4:25

#### Error code 4:26

#### Error code 4:27

## 5: OUT_OF_FILM

#### Error code 5:0

Reason: While moving a dye panel edge from the dye sensor to the printhead, it took too long for the tacho wheel to move the required amount. The film has probably either run out or snapped.

#### Error code 5:1

Reason: While advancing to the next dye panel, it too long for the next panel boundary to be detected.

#### Error code 5:2

Reason: It took too many attempts for the printer to find a particular panel of dye film (possibly because the dye sensor needs calibration).

#### Error code 5:3

Reason: A valid dye film RFID tag was found, but no physical ribbon could be detected while trying to take up the film slack.

#### Error code 5:4

Reason: A valid dye film RFID tag was found, but there were no shots remaining.

#### Error code 5:5

Reason: After printing a card, the printer was unable to decrement the number of remaining prints on the dye film RFID tag.

#### Error code 5:6

Reason: While advancing the dye film, the printer detected the end-of-film marker.

#### Error code 5:7

Reason: While moving the dye film, too great a time elapsed between tacho sensor counts. The film has probably either run out or snapped.

#### Error code 5:8

Reason: While trying to take up the film slack, no tacho pulses were observed within a reasonable amount of time

#### Error code 5:9

Reason: After completing a print job, the printer detected the end-of-film marker.

#### Error code 5:10

Reason: While trying to move past the transition region beween two dye panels, it took too long for the dye motor to move the the required amount.

#### Error code 5:11

Reason: Just before starting to print a panel, the printer detected the end-of-film marker.

## 6: FILM_INVALID

#### Error code 6:0

Reason: The fitted dye film had an invalid RFID tag. Either the tag was not programmed correctly or there is a problem with the RFID tag reader.

#### Error code 6:1

Reason: A dye film ribbon was detected, but a valid dye film RFID tag could not be found. This printed is not configured to permit tagless film.

#### Error code 6:2

Reason: The fitted dye film does not have the right region code for this printer. Try another roll of film.

#### Error code 6:3

Reason: The fitted dye film does not have the right dealer code for this printer. Try another roll of film.

#### Error code 6:4

Reason: The fitted dye film does not have the right project code for this printer. Try another roll of film.

#### Error code 6:5

Reason: The fitted dye film does not have the right grade code for this printer. Try another roll of film.

#### Error code 6:6

Reason: The fitted dye film is not of the right kind for this printer. Try another roll of film.

#### Error code 6:7

Reason: The fitted dye film is not of the right kind for this printer. Try another roll of film.

#### Error code 6:8

Reason: The fitted dye film is not of the right kind for this printer. Try another roll of film.

#### Error code 6:9

Reason: The fitted dye film is not of the right kind for this printer. Try another roll of film.

#### Error code 6:10

Reason: The fitted dye film seems to be encoded as a legacy Holokote or locking dongle tag. Check that there isn't a card or dongle present in the slot next to the rear film spool, or try another roll of film.

#### Error code 6:11

Reason: The fitted dye film seems to be encoded as a transfer film tag. Try another roll of film.

#### Error code 6:12

Reason: The fitted dye film seems to be encoded as a legacy multi ethernet upgrade tag. Try another roll of film.

#### Error code 6:13

Reason: The fitted dye film seems to be encoded as a legacy multi smart mode upgrade tag. Try another roll of film.

#### Error code 6:14

Reason: The fitted dye film seems to be encoded as a legacy multi duplex upgrade tag. Try another roll of film.

#### Error code 6:15

Reason: The fitted dye film seems to be encoded as a legacy internal printer tag. Try another roll of film.

#### Error code 6:16

Reason: The fitted dye film seems to have a non-dye film tag fitted. Try another roll of film.

## 7: REMOVE_FILM

#### Error code 7:0

Reason: The printer detected film was loaded when trying to calibrate dye LEDs and dye motor.

#### Error code 7:3

Reason: The printer detected film was loaded when trying to carry out an operation that requires no film to be present.

## 8: CAM_JAM

#### Error code 8:0

Reason: While moving the printhead cam to the closed position, it took too long to detect the trailing edge of the cam pulley flag.

#### Error code 8:1

Reason: While initialising the cam, it took too long to detect the leading edge of the cam pulley flag.

#### Error code 8:2

Reason: While initialising the cam, and having detected the leading edge of the cam pulley flag, it took too long to detect the trailing edge of the flag.

#### Error code 8:3

Reason: While moving the printhead cam to the open position, it took too long to detect the leading edge of the cam pulley flag.

## 9: FLIP_JAM

#### Error code 9:0

Reason: While initialising the flipper, it took too long to detect the start of the blocked region of the flange.

#### Error code 9:1

Reason: While initialising the flipper, and having detected the start of the blocked region of the flange, it took too long to detect the start of the unblocked region (the start of the slot).

#### Error code 9:2

Reason: While moving the card backwards to feed into the flipper, and having seen the card arrive at the mid sensor, it took too long for the mid sensor to unblock.

## 10: FILE_INVALID

#### Error code 10:0

Reason: The printer received a print job. The side number specified for one of the sides of the image data was invalid. This probably means the print job file was corrupt.

#### Error code 10:1

Reason: The printer received a print job. The format specified for the image payload was not supported. If updating the firmware does not fix this, it may be that the print job file is corrupt.

#### Error code 10:2

Reason: The printer received a print job containing magnetic track data. One of the tracks specified an invalid track number.

#### Error code 10:3

Reason: The printer received a print job containing magnetic track data. The number of bits specified for one of the tracks was out of range. This probably means that the print job file was corrupt.

#### Error code 10:4

Reason: The printer received a print job containing magnetic track data. The number of bits specified for one of the tracks was too great for the provided payload size. This probably means that the print job file was corrupt.

#### Error code 10:5

Reason: The printer received a print job containing magnetic track data. The bit density specified for one of the tracks was out of range. This probably means that the print job file was corrupt.

#### Error code 10:6

Reason: The printer received a print job. The panel ID specified for one of the panels was invalid. This probably means that the print job file was corrupt.

#### Error code 10:7

Reason: The printer received a print job. The width or height specified for the card was out of range. This probably means the print job file was corrupt.

#### Error code 10:8

Reason: The printer received a print job. The payload provided was not large enough to hold the image width specified. This probably means the print job file was corrupt.

#### Error code 10:9

Reason: The printer received a print job. The power adjustment for one of the panels was out of range. This probably means the print job file was corrupt.

#### Error code 10:11

Reason: The printer received a print job. The number of copies specified was less than 1. This means that the print job file is corrupt.

#### Error code 10:12

Reason: The printer received a print job containing magnetic track data. The number of encoding attempts requested was less than one.

#### Error code 10:13

Reason: The printer received a print job containing magnetic track data. The number of verification attempts requested was less than zero.

#### Error code 10:14

Reason: The printer received a print job. The x adjustment specified for a panel was out of range. This probably means the print job file was corrupt.

#### Error code 10:15

Reason: The printer received a print job. The y adjustment specified for a panel was out of range. This probably means the print job file was corrupt.

#### Error code 10:16

Reason: The printer received a print job. An area or hole setting for one of the panels was missing a required element. This probably means the print job file was corrupt.

#### Error code 10:17

Reason: The printer received a print job. An area or hole setting for one of the panels had an out-of-range value. This probably means the print job file was corrupt.

#### Error code 10:18

Reason: The printer received a print job. The X coordinate for the HoloCode is out of range. This probably means the print job file was corrupt.

#### Error code 10:19

Reason: The printer received a print job. The Y coordinate for the HoloCode is out of range. This probably means the print job file was corrupt.

#### Error code 10:20

Reason: The printer received a print job. The module size for the HoloCode is out of range. This probably means the print job file was corrupt.

#### Error code 10:21

Reason: The printer received a print job. The margin for the HoloCode is out of range. This probably means the print job file was corrupt.

#### Error code 10:22

Reason: The printer received a print job. The format for the HoloCode is unsupported. This probably means the print job file was corrupt.

#### Error code 10:23

Reason: The printer received a print job. The data for the HoloCode is either empty or too long. This probably means the print job file was corrupt.

## 11: SOFTWARE_OUTDATED

#### Error code 11:0

Reason: The fitted dye film has a data format which the printer could not understand. The printer software needs to be upgraded in order to support this type of dye film.

## 12: SENSOR_FAILURE

#### Error code 12:0

Reason: While hand feeding a card, the rear sensor blocked before the front one.

#### Error code 12:1

Reason: While hand feeding a card, and having seen the card reach the front sensor, the rear sensor blocked before the front sensor unblocked.

#### Error code 12:3

Reason: While feeding a card from the hopper, the front sensor blocked before the mid one.

#### Error code 12:4

Reason: While feeding a card from the hopper, the front sensor blocked before the rear one.

#### Error code 12:5

Reason: While trying to feed a card from the hopper, the mid sensor triggered before the rear one.

## 13: INTERNAL_ERROR

#### Error code 13:1

Reason: The printhead took too long to reach a temperature suitable for printing. There may be a fault with the printhead temperature sensor.

#### Error code 13:2

Reason: The mag PCB MCU reported that an error occurred while trying to carry out an operation or interpret a command.

#### Error code 13:3

Reason: The mag driver reported that an error occurred while trying to carry out an operation.

#### Error code 13:4

Reason: Communication with the print engine microcontroller failed. If rebooting the printer does not fix this problem, try updating the firmware. If that does not work, there is probably a hardware fault.

#### Error code 13:5

Reason: The print engine microcontroller reported an error. If rebooting the printer does not fix this problem, try updating the firmware. If that does not work, there is probably a hardware fault.

#### Error code 13:6

Reason: During initialisation the printer could not program the FPGA. Ensure the printer is running the latest software, reboot the printer, and try again. If this does not work there is either a bug in the printer software or a hardware fault.

#### Error code 13:7

#### Error code 13:8

#### Error code 13:9

#### Error code 13:11

#### Error code 13:12

#### Error code 13:13

#### Error code 13:14

#### Error code 13:15

#### Error code 13:16

#### Error code 13:17

#### Error code 13:18

#### Error code 13:19

#### Error code 13:20

#### Error code 13:21

#### Error code 13:22

#### Error code 13:23

#### Error code 13:24

#### Error code 13:25

#### Error code 13:26

#### Error code 13:27

#### Error code 13:28

#### Error code 13:29

#### Error code 13:30

#### Error code 13:31

#### Error code 13:32

#### Error code 13:33

#### Error code 13:34

#### Error code 13:35

#### Error code 13:36

#### Error code 13:37

#### Error code 13:38

#### Error code 13:39

#### Error code 13:40

#### Error code 13:41

#### Error code 13:42

#### Error code 13:43

#### Error code 13:44

#### Error code 13:45

#### Error code 13:46

#### Error code 13:47

#### Error code 13:48

#### Error code 13:49

#### Error code 13:50

#### Error code 13:51

#### Error code 13:52

#### Error code 13:53

#### Error code 13:54

#### Error code 13:55

#### Error code 13:56

## 14: SD_CARD_UNSIGNED

#### Error code 14:0

Reason: The internal SD card did not have a valid signature.

## 15: HOLOKOTE_INVALID

#### Error code 15:0

Reason: While attempting to validate a Holokote file, the printer found that the file was not in the right format. Either it is not the right type of file, or the data has been corrupted.

## 16: HOLOKOTE_NOT_AUTH

#### Error code 16:0

Reason: While attempting to validate a Holokote file, the printer found that the file was not licensed for this printer. It is possible that the file was intended for a different printer.

## 17: UPGRADE_INVALID

#### Error code 17:0

Reason: While attempting to validate an upgrade file, the printer found that the file was not in the right format. Either it is not the right type of file, or the data has been corrupted.

#### Error code 17:1

Reason: While attempting to validate an upgrade file, the printer found that the file was not in the right format. Either it is not the right type of file, or the data has been corrupted.

#### Error code 17:2

Reason: While attempting to validate an upgrade file, the printer could not interpret the file's upgrade commands. Either it is not the right type of file, or the data has been corrupted.

## 18: UPGRADE_NOT_AUTH

#### Error code 18:0

Reason: While attempting to validate an upgrade file, the printer found that the file was not licensed for this printer. It is possible that the file was intended for a different printer.

## 19: SOFTWARE_INVALID

## 20: SD_WRITE_FAILED

#### Error code 20:0

Reason: While performing a system software update, an error occurred while trying to write temporary update data to the SD card.

#### Error code 20:2

Reason: While attempting to apply an upgrade, the printer was unable to create the upgrade directory on the SD card. Either the SD card is missing, unformatted or functioning incorrectly.

#### Error code 20:3

Reason: While attempting to install a custom Holokote image, the printer was unable to create the overcoat directory on the SD card. Either the SD card is missing, unformatted or functioning incorrectly.

#### Error code 20:4

Reason: While attempting to update the system image, the printer was unable to create the system upgrade directory on the SD card. Either the SD card is missing, unformatted or functioning incorrectly.

#### Error code 20:5

Reason: While attempting to format the SD card at the start of a soak routine, the formatting process failed.

#### Error code 20:6

#### Error code 20:7

## 21: INSTALL_FAILED

#### Error code 21:0

Reason: While performing a system software update, an error was reported by the software update script.

## 22: DUPLEX_DISABLED

#### Error code 22:0

Reason: The printer received a double-sided print job, but does not have duplex printing enabled.

## 23: MAG_DISABLED

#### Error code 23:0

Reason: The printer received a print job which required mag encoding, but does not have mag encoding enabled.

## 24: FILM_NO_COLOUR

#### Error code 24:0

Reason: The printer received a colour print job, but does not have colour film fitted.

## 25: FILM_NO_OVERCOAT

## 26: MOTOR_FAULT

#### Error code 26:0

Reason: The print engine MCU reported a dye film motor fault.

#### Error code 26:1

Reason: The print engine MCU reported a card feed motor fault.

#### Error code 26:2

Reason: The print engine MCU reported a printhead cam motor fault.

#### Error code 26:3

Reason: The print engine MCU reported a flip position motor fault while moving the card. Note that this is the flipper motor which drives the card, not the rotation motor.

#### Error code 26:4

Reason: The print engine MCU reported a flip position motor fault while rotating the flipper. Note that this is the flipper motor which drives the card, not the rotation motor.

#### Error code 26:5

Reason: The print engine MCU reported a flip rotation motor fault. Note that this is the flipper motor which rotates the flipper, not the one which drives the card

#### Error code 26:6

Reason: The print engine MCU reported a main card drive motor fault.

## 27: CLEAN_REQUIRED

#### Error code 27:0

Reason: On start-up, the printer detected that it was overdue for cleaning.

## 28: NO_PRINTHEAD

#### Error code 28:0

Reason: The printhead does not seem to be fitted.

## 29: NO_SD_CARD

#### Error code 29:0

Reason: The internal SD card could not be detected.

## 30: MAG_VERIFY_FAILED

#### Error code 30:0

Reason: While attempting to verify mag data after an encoding operation, the printer found that the data read back from the mag stripe did not match the data written.

## 31: COLOUR_DISABLED

#### Error code 31:0

Reason: The printer received a colour print job, but does not have colour printing enabled.

#### Error code 31:11

Reason: WRONG FILM TYPE. A compatible (non-genuine) ribbon is the likely cause - check the Format field; 2,9 usually means a compatible ribbon.

## 32: DPI600_DISABLED

## 33: FILM_NO_NPANEL

#### Error code 33:0

Reason: The printer recevied a job with neutral panel options, but the fitted dye film does not have neutral panels.

## 34: FILM_NO_PPANEL

## 35: NO_MAG_DATA

#### Error code 35:0

Reason: The printer was given the Mag option, but no mag data exists in the print job payload. If mag encoding is requested, at least one mag track must be non-empty.

---

## Related

- [XR260D_K Quick Start](./quickstart.md)
- [XR260D_K Advanced Guide](./advanced.md)
- [XR260D_K Troubleshooting](./troubleshooting.md)
- [Card Quality & Printing Standard](../../../standard/printing-standard.md)
- [X Series FAQ](./faq.md)

## Feedback

If your error code is not listed here, please open an [Issue](https://github.com/gudecard/Gudecard-Support/issues) with the full error code shown on the printer panel.
Official after-sales hotline: **020-38207273**
