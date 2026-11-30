import sharp from 'sharp'
import fs from 'node:fs/promises'

/**
 * Regenerate the small 3D world text textures with Krish's details.
 * The career textures are masks: red/green carry the lettering, blue stays at 0.
 */
const careers = [
    { file: 'careerFreelancer.png', width: 240, height: 60, lines: [ 'Krish Singh' ] },
    { file: 'careerHetic.png', width: 316, height: 60, lines: [ 'Creative', 'developer' ] },
    { file: 'careerImmersiveGarden.png', width: 340, height: 60, lines: [ 'XZEE agency' ] },
    { file: 'careerIRLTeacher.png', width: 268, height: 92, lines: [ 'Based in', 'India' ] },
    { file: 'careerOnlineTeacher.png', width: 332, height: 92, lines: [ 'Open for', 'freelance' ] },
    { file: 'careerUzik.png', width: 168, height: 60, lines: [ 'GitHub' ] },
]

const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const makeCareerSvg = ({ width, height, lines }, size) =>
{
    const lineHeight = size * 0.92
    const startY = height / 2 - (lineHeight * (lines.length - 1)) / 2
    const tspans = lines.map((line, index) =>
        `<tspan x="50%" y="${startY + index * lineHeight}" dominant-baseline="middle">${escape(line)}</tspan>`
    ).join('')

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
        <rect width="100%" height="100%" fill="#000000"/>
        <text text-anchor="middle" font-family="false" font-size="${size}" fill="#ffff00" letter-spacing="0.5">${tspans}</text>
    </svg>`
}

const measure = async ({ data, info }) =>
{
    let minX = info.width, maxX = 0, minY = info.height, maxY = 0
    for(let y = 0; y < info.height; y++)
    {
        for(let x = 0; x < info.width; x++)
        {
            const i = (y * info.width + x) * info.channels
            if(data[i] > 12)
            {
                minX = Math.min(minX, x)
                maxX = Math.max(maxX, x)
                minY = Math.min(minY, y)
                maxY = Math.max(maxY, y)
            }
        }
    }
    return { width: maxX - minX, height: maxY - minY }
}

for(const career of careers)
{
    let chosen = null

    for(let size = 56; size >= 16; size -= 1)
    {
        const svg = makeCareerSvg(career, size)
        const raw = await sharp(Buffer.from(svg)).raw().toBuffer({ resolveWithObject: true })
        const bbox = await measure(raw)
        if(bbox.width <= career.width - 12 && bbox.height <= career.height - 8)
        {
            chosen = { size, svg }
            break
        }
    }

    if(!chosen)
        throw new Error(`No font size fits ${career.file}`)

    await sharp(Buffer.from(chosen.svg))
        .png()
        .toFile(`static/career/${career.file}`)

    console.log(`${career.file}: ${career.lines.join(' / ')} @ ${chosen.size}px`)
}

/**
 * Social share image
 */
const shareSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#101410"/>
            <stop offset="1" stop-color="#26351d"/>
        </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect x="40" y="40" width="1120" height="550" rx="28" fill="none" stroke="#c9b17a" stroke-width="3" opacity="0.6"/>
    <text x="90" y="250" font-family="false" font-size="148" fill="#ffffff">Krish Singh</text>
    <text x="94" y="330" font-family="DejaVu Sans, sans-serif" font-size="38" letter-spacing="5" fill="#c9b17a">CREATIVE DEVELOPER · INDIA</text>
    <text x="94" y="470" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#d9dfd4">A little 3D world about design, code and motion.</text>
    <text x="94" y="525" font-family="DejaVu Sans, sans-serif" font-size="30" fill="#c9b17a">krishdev.ai.studio</text>
</svg>`

await sharp(Buffer.from(shareSvg)).png().toFile('static/social/share-image.png')
console.log('share-image.png generated')
