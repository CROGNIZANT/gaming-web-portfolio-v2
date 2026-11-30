import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
import fs from 'node:fs/promises'

const targets = [
    { key: 'school', url: 'http://127.0.0.1:8091/' },
]

const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
})

const shotsDir = '/tmp/opencode/shots'
await fs.mkdir(shotsDir, { recursive: true })

for(const target of targets)
{
    const page = await browser.newPage()
    await page.setViewport({ width: 1440, height: 810, deviceScaleFactor: 1 })

    try
    {
        await page.goto(target.url, { waitUntil: 'networkidle2', timeout: 45000 })
    }
    catch(error)
    {
        console.log(`${target.key}: navigation warning — ${error.message}`)
    }

    await new Promise(resolve => setTimeout(resolve, 2500))

    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight)
    const maxScroll = Math.max(0, pageHeight - 810)
    const positions = [0, Math.round(maxScroll * 0.5), maxScroll]
    const uniquePositions = [...new Set(positions)]

    let index = 1
    for(const y of uniquePositions)
    {
        await page.evaluate(scrollY => window.scrollTo(0, scrollY), y)
        await new Promise(resolve => setTimeout(resolve, 900))

        const raw = `${shotsDir}/${target.key}-${index}-raw.png`
        await page.screenshot({ path: raw })

        await sharp(raw)
            .resize(960, 540, { fit: 'cover', position: 'top' })
            .png()
            .toFile(`static/projects/images/${target.key}-${index}.png`)

        await sharp(raw)
            .resize(240, 136, { fit: 'cover', position: 'top' })
            .png()
            .toFile(`static/lab/images/${target.key}-${index}-mini.png`)

        console.log(`${target.key}-${index}: scroll ${y} / ${maxScroll}`)
        index++
    }

    await page.close()
}

await browser.close()
console.log('Screenshots done')
