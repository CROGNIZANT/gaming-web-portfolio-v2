import fs from 'node:fs'
import path from 'node:path'
import opentype from 'opentype.js'
import * as THREE from 'three'

const fontPath = '/usr/share/fonts/truetype/pally/Pally-Bold.ttf'
const fontBuffer = fs.readFileSync(fontPath)
const font = opentype.parse(fontBuffer.buffer.slice(fontBuffer.byteOffset, fontBuffer.byteOffset + fontBuffer.byteLength))
const targetGlyphs = { K: 'K', H: 'H' }

const sampleCubic = (p0, p1, p2, p3, steps = 10) =>
{
    const points = []
    for(let i = 1; i <= steps; i++)
    {
        const t = i / steps
        const u = 1 - t
        points.push(new THREE.Vector2(
            u ** 3 * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t ** 3 * p3.x,
            u ** 3 * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t ** 3 * p3.y
        ))
    }
    return points
}

const sampleQuadratic = (p0, p1, p2, steps = 10) =>
{
    const points = []
    for(let i = 1; i <= steps; i++)
    {
        const t = i / steps
        const u = 1 - t
        points.push(new THREE.Vector2(
            u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
            u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
        ))
    }
    return points
}

const makeGlyphGeometry = (letter) =>
{
    const glyphPath = font.getPath(letter, 0, 0, 100)
    const contours = []
    let current = null
    let start = null
    let cursor = null

    for(const command of glyphPath.commands)
    {
        if(command.type === 'M')
        {
            if(current && current.length > 1)
                contours.push(current)

            start = new THREE.Vector2(command.x, command.y)
            cursor = start
            current = [ start ]
        }
        else if(command.type === 'L')
        {
            cursor = new THREE.Vector2(command.x, command.y)
            current.push(cursor)
        }
        else if(command.type === 'C')
        {
            const p1 = new THREE.Vector2(command.x1, command.y1)
            const p2 = new THREE.Vector2(command.x2, command.y2)
            const p3 = new THREE.Vector2(command.x, command.y)
            current.push(...sampleCubic(cursor, p1, p2, p3))
            cursor = p3
        }
        else if(command.type === 'Q')
        {
            const p1 = new THREE.Vector2(command.x1, command.y1)
            const p2 = new THREE.Vector2(command.x, command.y)
            current.push(...sampleQuadratic(cursor, p1, p2))
            cursor = p2
        }
        else if(command.type === 'Z')
        {
            if(current && current.length > 1)
                contours.push(current)

            current = null
            cursor = start
        }
    }

    if(current && current.length > 1)
        contours.push(current)

    if(!contours.length)
        throw new Error(`No contours for ${letter}`)

    const areas = contours.map((contour) =>
    {
        let area = 0
        for(let i = 0; i < contour.length; i++)
        {
            const a = contour[i]
            const b = contour[(i + 1) % contour.length]
            area += a.x * b.y - b.x * a.y
        }
        return { contour, area: Math.abs(area), sign: Math.sign(area) }
    })

    areas.sort((a, b) => b.area - a.area)

    const outer = areas[0]
    const shape = new THREE.Shape(outer.contour)
    for(const item of areas.slice(1))
    {
        const hole = new THREE.Path(item.contour)
        shape.holes.push(hole)
    }

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.46,
        bevelEnabled: false,
        curveSegments: 8,
    })

    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    const width = box.max.x - box.min.x
    const height = box.max.y - box.min.y
    const scale = 1.5 / height

    geometry.scale(scale, scale, 1)
    geometry.computeBoundingBox()
    const box2 = geometry.boundingBox
    geometry.translate(
        -(box2.max.x + box2.min.x) / 2,
        -(box2.max.y + box2.min.y) / 2,
        -0.23
    )

    geometry.computeVertexNormals()

    const uv = new Float32Array(geometry.attributes.position.count * 2)
    for(let i = 0; i < uv.length; i += 2)
    {
        uv[i] = 0.74
        uv[i + 1] = 0.5
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))

    return geometry
}

const shapeFromPoints = (points) => new THREE.Shape(points.map(([ x, y ]) => new THREE.Vector2(x, y)))

const rectShape = (x1, y1, x2, y2) => shapeFromPoints([
    [ x1, y1 ], [ x2, y1 ], [ x2, y2 ], [ x1, y2 ],
])

const normalizeGeometry = (geometry) =>
{
    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    const scale = 1.5 / (box.max.y - box.min.y)

    geometry.scale(scale, scale, 1)
    geometry.computeBoundingBox()
    const box2 = geometry.boundingBox
    geometry.translate(
        -(box2.max.x + box2.min.x) / 2,
        -(box2.max.y + box2.min.y) / 2,
        -0.23
    )
    geometry.computeVertexNormals()

    const uv = new Float32Array(geometry.attributes.position.count * 2)
    for(let i = 0; i < uv.length; i += 2)
    {
        uv[i] = 0.74
        uv[i + 1] = 0.5
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    return geometry
}

const makeBlockGlyphGeometry = (letter) =>
{
    const shapes = letter === 'R'
        ? [
            rectShape(-0.55, -0.75, -0.35, 0.75),
            rectShape(-0.35, 0.55, 0.35, 0.75),
            rectShape(0.22, 0.15, 0.42, 0.55),
            rectShape(-0.35, 0.15, 0.35, 0.35),
            shapeFromPoints([
                [ -0.35, 0.25 ], [ 0.12, 0.25 ], [ 0.52, -0.75 ],
                [ 0.28, -0.75 ], [ -0.08, 0.05 ], [ -0.35, 0.05 ],
            ]),
        ]
        : [
            rectShape(-0.45, 0.55, 0.45, 0.75),
            rectShape(-0.55, -0.45, -0.35, 0.75),
            rectShape(-0.35, -0.75, 0.35, -0.55),
            rectShape(0.22, -0.45, 0.42, -0.05),
            rectShape(0.02, -0.15, 0.42, 0.05),
        ]

    return normalizeGeometry(new THREE.ExtrudeGeometry(shapes, {
        depth: 0.46,
        bevelEnabled: false,
        curveSegments: 4,
    }))
}

const geometries = {}
for(const letter of Object.values(targetGlyphs))
    geometries[letter] = normalizeGeometry(makeGlyphGeometry(letter))
geometries.R = makeBlockGlyphGeometry('R')
geometries.G = makeBlockGlyphGeometry('G')

const align = (value) => (value + 3) & ~3

const patchGlb = (file) =>
{
    if(!fs.existsSync(file))
        return

    const source = fs.readFileSync(file)
    const jsonLength = source.readUInt32LE(12)
    const json = JSON.parse(source.subarray(20, 20 + jsonLength).toString())
    const binChunkStart = 20 + jsonLength
    const binLength = source.readUInt32LE(binChunkStart)
    const oldBin = Buffer.from(source.subarray(binChunkStart + 8, binChunkStart + 8 + binLength))

    const chunks = [ oldBin ]
    let cursor = align(oldBin.length)
    chunks.push(Buffer.alloc(cursor - oldBin.length))

    const appendBuffer = (data) =>
    {
        const bufferViewIndex = json.bufferViews.length
        json.bufferViews.push({
            buffer: 0,
            byteOffset: cursor,
            byteLength: data.byteLength,
            target: data instanceof Uint16Array ? 34963 : 34962,
        })
        const bytes = Buffer.from(data.buffer, data.byteOffset, data.byteLength)
        chunks.push(bytes)
        const previousCursor = cursor
        cursor = align(previousCursor + bytes.length)
        chunks.push(Buffer.alloc(cursor - (previousCursor + bytes.length)))
        return bufferViewIndex
    }

    const appendAccessor = (data, type, componentType, includeBounds = false) =>
    {
        const bufferView = appendBuffer(data)
        const accessor = {
            bufferView,
            componentType,
            count: data.length / (type === 'VEC3' ? 3 : type === 'VEC2' ? 2 : 1),
            type,
        }

        if(includeBounds)
        {
            const size = type === 'VEC3' ? 3 : 2
            const min = Array(size).fill(Infinity)
            const max = Array(size).fill(-Infinity)
            for(let i = 0; i < data.length; i += size)
            {
                for(let c = 0; c < size; c++)
                {
                    min[c] = Math.min(min[c], data[i + c])
                    max[c] = Math.max(max[c], data[i + c])
                }
            }
            accessor.min = min
            accessor.max = max
        }

        const accessorIndex = json.accessors.length
        json.accessors.push(accessor)
        return accessorIndex
    }

    const makePrimitiveAccessors = (geometry) =>
    {
        const position = new Float32Array(geometry.attributes.position.array)
        const normal = new Float32Array(geometry.attributes.normal.array)
        const uv = new Float32Array(geometry.attributes.uv.array)
        const indexArray = geometry.index
            ? geometry.index.array
            : Uint16Array.from({ length: geometry.attributes.position.count }, (_, index) => index)
        const indices = indexArray instanceof Uint16Array ? indexArray : new Uint16Array(indexArray)

        return {
            POSITION: appendAccessor(position, 'VEC3', 5126, true),
            NORMAL: appendAccessor(normal, 'VEC3', 5126),
            TEXCOORD_0: appendAccessor(uv, 'VEC2', 5126),
            indices: appendAccessor(indices, 'SCALAR', 5123),
        }
    }

    const newAccessors = {}
    for(const [ letter, geometry ] of Object.entries(geometries))
        newAccessors[letter] = makePrimitiveAccessors(geometry)

    // Physical letters are scattered; read in walking order this spells BRUNO SIMON.
    // Replace them with KRISH SINGH, reusing the original R/S/I/N geometry where possible.
    const replacements = new Map([
        [ 43, 'K' ], // visually first
        [ 41, 'R' ], // visually second
        [ 39, 'I' ],
        [ 37, 'S' ],
        [ 35, 'H' ],
        [ 33, 'S' ],
        [ 31, 'I' ],
        [ 29, 'N' ],
        [ 27, 'G' ],
        [ 25, 'H' ],
    ])

    const sourceMeshes = {
        I: json.nodes[31].mesh,
        S: json.nodes[33].mesh,
        N: json.nodes[25].mesh,
    }

    for(const [ nodeIndex, letter ] of replacements)
    {
        const node = json.nodes[nodeIndex]
        if(sourceMeshes[letter] !== undefined)
        {
            node.mesh = sourceMeshes[letter]
            continue
        }

        const accessors = newAccessors[letter]
        const meshIndex = json.meshes.length
        json.meshes.push({
            name: `krishLetter${letter}`,
            primitives: [
                {
                    attributes: {
                        POSITION: accessors.POSITION,
                        NORMAL: accessors.NORMAL,
                        TEXCOORD_0: accessors.TEXCOORD_0,
                    },
                    indices: accessors.indices,
                    material: 0,
                },
            ],
        })
        node.mesh = meshIndex
    }

    const bin = Buffer.concat(chunks)

    const jsonBytes = Buffer.from(JSON.stringify(json))
    const jsonPad = (4 - (jsonBytes.length % 4)) % 4
    const jsonOutput = Buffer.concat([ jsonBytes, Buffer.alloc(jsonPad, 0x20) ])
    const binPad = (4 - (bin.length % 4)) % 4
    const binOutput = Buffer.concat([ bin, Buffer.alloc(binPad) ])

    const totalLength = 12 + 8 + jsonOutput.length + 8 + binOutput.length
    const output = Buffer.alloc(totalLength)
    let offset = 0
    output.writeUInt32LE(0x46546c67, offset); offset += 4
    output.writeUInt32LE(2, offset); offset += 4
    output.writeUInt32LE(totalLength, offset); offset += 4
    output.writeUInt32LE(jsonOutput.length, offset); offset += 4
    output.writeUInt32LE(0x4e4f534a, offset); offset += 4
    jsonOutput.copy(output, offset); offset += jsonOutput.length
    output.writeUInt32LE(binOutput.length, offset); offset += 4
    output.writeUInt32LE(0x004e4942, offset); offset += 4
    binOutput.copy(output, offset)

    fs.writeFileSync(file, output)
    console.log(`${file}: landing letters now spell KRISH SINGH`)
}

patchGlb('static/areas/areas.glb')
patchGlb('static/areas/areas-compressed.glb')

// Remove the original author path from terrain PNG metadata.
const { default: sharp } = await import('sharp')
if(fs.existsSync('static/terrain/terrain.png'))
{
    const temp = 'static/terrain/terrain-clean.png'
    await sharp('static/terrain/terrain.png').png({ metadata: false }).toFile(temp)
    fs.renameSync(temp, 'static/terrain/terrain.png')
    console.log('static/terrain/terrain.png: metadata cleaned')
}
