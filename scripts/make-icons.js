// Borç Pusulası — ikon üretici. SVG -> PNG (sharp).
// sharp yalnızca yerel geliştirmede gerekir: npm run icons:install
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const assets = path.join(__dirname, '..', 'assets');

// Basit, şık, göze çarpan pusula: canlı mavi gradyan + parlak iğne
function pusulaSvg({ bg = true, monochrome = false } = {}) {
  const bgFill = monochrome
    ? '#FFFFFF'
    : bg
      ? `<rect width="1024" height="1024" rx="224" fill="url(#bg)"/>`
      : '';

  const defs = monochrome
    ? ''
    : `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1D4ED8"/>
        <stop offset="55%" stop-color="#2563EB"/>
        <stop offset="100%" stop-color="#06B6D4"/>
      </linearGradient>
      <linearGradient id="needleN" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#BAE6FD"/>
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="8" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>`;

  const ringColor = monochrome ? '#FFFFFF' : '#FFFFFF';
  const ringOpacity = monochrome ? '1' : '0.35';
  const hubFill = monochrome ? '#FFFFFF' : '#0F172A';
  const southOpacity = monochrome ? '0.45' : '0.5';
  const northFill = monochrome ? '#FFFFFF' : 'url(#needleN)';

  const pusula = `
    <g ${monochrome ? '' : 'filter="url(#glow)"'}>
      <circle cx="512" cy="512" r="340" fill="none" stroke="${ringColor}" stroke-opacity="${ringOpacity}" stroke-width="18"/>
      <circle cx="512" cy="512" r="280" fill="none" stroke="${ringColor}" stroke-opacity="${monochrome ? '0.35' : '0.12'}" stroke-width="4"/>
      <circle cx="512" cy="188" r="14" fill="${ringColor}" fill-opacity="${monochrome ? '1' : '0.95'}"/>
      <circle cx="836" cy="512" r="10" fill="${ringColor}" fill-opacity="${monochrome ? '0.6' : '0.4'}"/>
      <circle cx="512" cy="836" r="10" fill="${ringColor}" fill-opacity="${monochrome ? '0.6' : '0.4'}"/>
      <circle cx="188" cy="512" r="10" fill="${ringColor}" fill-opacity="${monochrome ? '0.6' : '0.4'}"/>
      <polygon points="512,820 472,512 552,512" fill="${ringColor}" fill-opacity="${southOpacity}"/>
      <polygon points="512,204 472,512 552,512" fill="${northFill}"/>
      <circle cx="512" cy="512" r="56" fill="${hubFill}"/>
      <circle cx="512" cy="512" r="56" fill="none" stroke="${ringColor}" stroke-width="${monochrome ? '0' : '8'}" stroke-opacity="0.9"/>
      <circle cx="512" cy="512" r="18" fill="${ringColor}"/>
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}${bgFill}${pusula}</svg>`;
}

async function main() {
  await sharp(Buffer.from(pusulaSvg({ bg: true }))).png().toFile(path.join(assets, 'icon.png'));

  const fgInner = pusulaSvg({ bg: false }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const fg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <g transform="translate(512,512) scale(0.68) translate(-512,-512)">${fgInner}</g></svg>`;
  await sharp(Buffer.from(fg)).png().toFile(path.join(assets, 'android-icon-foreground.png'));

  await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#0F1621' } })
    .png()
    .toFile(path.join(assets, 'android-icon-background.png'));

  const mono = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <g transform="translate(512,512) scale(0.72) translate(-512,-512)">${pusulaSvg({ bg: false, monochrome: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`;
  await sharp(Buffer.from(mono)).png().toFile(path.join(assets, 'android-icon-monochrome.png'));

  await sharp(Buffer.from(pusulaSvg({ bg: false }))).resize(512, 512).png().toFile(path.join(assets, 'splash-icon.png'));
  await sharp(Buffer.from(pusulaSvg({ bg: true }))).resize(96, 96).png().toFile(path.join(assets, 'favicon.png'));

  console.log('İkonlar üretildi: icon, android foreground/background/monochrome, splash, favicon');
}

main().catch(e => { console.error(e); process.exit(1); });
