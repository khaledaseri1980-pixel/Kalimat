# Puts only the site's own files in out/ (no sound files, tools or notes)
set -e
rm -rf out
mkdir -p out/audio
cp -r index.html sw.js manifest.json whyd.json examples.json about.html delete.html privacy.html terms.html THIRD_PARTY_NOTICES.txt icons fonts data vendor out/
cp audio/words.json out/audio/
printf '/ /index.html 200\n' > out/_redirects
