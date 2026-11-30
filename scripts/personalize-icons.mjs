import sharp from 'sharp'
import fs from 'node:fs/promises'

const icon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="96" fill="#0b0f0b"/>
    <rect x="28" y="28" width="456" height="456" rx="78" fill="none" stroke="#c9b17a" stroke-width="18"/>
    <text x="256" y="292" text-anchor="middle" dominant-baseline="middle" font-family="false" font-size="340" fill="#ffffff">K</text>
    <circle cx="382" cy="382" r="26" fill="#c9b17a"/>
</svg>`

const sizes = [
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'favicon-96x96.png', size: 96 },
    { file: 'web-app-manifest-192x192.png', size: 192 },
    { file: 'web-app-manifest-512x512.png', size: 512 },
]

for(const { file, size } of sizes)
{
    await sharp(Buffer.from(icon(size))).png().toFile(`static/favicons/${file}`)
    console.log(file)
}

const faviconPng = await sharp(Buffer.from(icon(512))).png().toBuffer()
await fs.writeFile('static/favicons/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><image width="512" height="512" href="data:image/png;base64,${faviconPng.toString('base64')}"/></svg>`)
await fs.writeFile('static/favicons/favicon.ico', faviconPng)
console.log('favicon.svg, favicon.ico')
