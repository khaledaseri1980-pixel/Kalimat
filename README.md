# Kalimat
English vocabulary learning android app

The app is a single file: `index.html`.

## Private use and saving progress
The app is published as a private Claude artifact: only the owner can open it, by signing in to their Claude account.
Progress is saved to the owner's account (db document `progress/main`, rule: read and write by the owner only)
and loads on any device where the page is opened. Every change is saved on the device first and uploaded 1.5 seconds later;
when the page opens or the tab comes back into view, the newer copy (device or account) wins.

Opened outside Claude (e.g. as a local file), the app saves progress in that browser only.
