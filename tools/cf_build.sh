# Puts only the site's own files in out/ (no sound files, tools or notes)
set -e
rm -rf out
mkdir -p out/audio
cp -r index.html sw.js manifest.json whyd.json examples.json 404.html pricing.html about.html delete.html privacy.html terms.html refund.html THIRD_PARTY_NOTICES.txt icons fonts data vendor out/
cp audio/words.json out/audio/
printf '/ /index.html 200\n' > out/_redirects
# no other site may show this one inside a frame; always encrypted
cat > out/_headers <<'H'
/*
  Content-Security-Policy: frame-ancestors 'none'
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000; includeSubDomains
/fonts/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/data/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
H
