## The problem

In a colposcopy the physician looks through a lens, decides on the spot and then has to document what was seen: which image belongs to which phase, where each finding was, and what the patient takes home. The practice we started with relied on software that needed a technician to install it, update it or move it to another computer. When the technician does not show up, the records stay trapped on one machine.

**Cajal** is our answer: a desktop application that captures images during the exam, files them in the patient's record and assembles the PDF report. It is named after Santiago Ramón y Cajal: look through a lens and document what you see.

## What it deliberately does not do

Cajal **does not interpret images**. It does not detect lesions, classify findings or suggest diagnoses. That product decision was written down on day one: software that analyzes the image may end up regulated as a medical device, with registration and post-market surveillance. Software that documents what the physician decides is a different thing, and every new feature is checked against that boundary.

It has no scheduling or invoicing either. The practice already had those covered.

## What we built

- **Capture from any camera the system recognizes.** An analog capture card attached to the existing colposcope works just as well as a modern USB camera. Images are taken with a click, a key or a foot pedal, and each one is labeled with its phase: no preparation, green filter, acetic acid or Lugol's iodine.
- **The original is never touched.** Every image is stored as a lossless PNG with a fingerprint that reveals a missing or altered file. Marks, outlines and arrows live separately, as data with relative positions; the drawn version is only generated for the report.
- **The cervix guide.** A circle with clock positions that the physician places, rotates and resizes over the photo. From there, the clock position of each mark is geometry, computed in real pixels so that a non-square image does not distort it.
- **Marks belong to the exam, not to the photo.** Mark 2 is the same one in the acetic acid image and in the Lugol image, and removing mark 1 does not renumber the rest: yesterday's report still says what today's does.
- **A report that fits.** If the text runs long, the type drops from 10 to 8 points; if that is still not enough, the report continues on another page back at 10. No line is ever cut off silently. It can be printed, or sent by WhatsApp or email.

## The data lives in the practice

A SQLite database and a folder of images, on the physician's own computer. No internet connection is needed to work. Backups leave the machine encrypted, and the key is protected in two ways: by the password and by a printed recovery sheet. The main risk is not an attacker, it is the practice forgetting its password and losing everything.

To look things up from another computer, there is an encrypted copy in the physician's own cloud storage. Only one computer edits; the others view records and add notes, which are never overwritten. Without simultaneous edits there are no conflicts to resolve.

## No technician required

The installer does not ask for administrator rights. New versions download in the background and install **on exit**, never in the middle of a consultation. A guided setup takes the physician from the first screen to ready-to-work, and the history from the previous software is imported as is: anything doubtful is flagged for the physician to review, not corrected on their behalf.

## What the demo shows

An invented exam, with drawn diagrams in place of clinical photographs. Capture an image in any phase, place marks, rotate the guide and watch the clock position of each one change. Then lengthen the report text until it no longer fits on one sheet.
