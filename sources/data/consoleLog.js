const text = `
 ██╗  ██╗██████╗ ██╗███████╗██╗  ██╗
 ██║ ██╔╝██╔══██╗██║██╔════╝██║  ██║
 █████╔╝ ██████╔╝██║███████╗███████║
 ██╔═██╗ ██╔══██╗██║╚════██║██╔══██║
 ██║  ██╗██║  ██║██║███████║██║  ██║
 ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝╚══════╝╚═╝  ╚═╝

 ███████╗██╗███╗   ██╗ ██████╗ ██╗██╗
 ██╔════╝██║████╗  ██║██╔════╝ ██║██║
 ███████╗██║██╔██╗ ██║██║  ███╗██║██║
 ╚════██║██║██║╚██╗██║██║   ██║██║██║
 ███████║██║██║ ╚████║╚██████╔╝██║███████╗
 ╚══════╝╚═╝╚═╝  ╚═══╝ ╚═════╝ ╚═╝╚══════╝

╔═ Intro ═══════════════╗
║ Hi, I'm Krish Singh — a creative front-end developer based in India.
║ I build digital worlds where design meets code, motion and interaction.
╚═══════════════════════╝

╔═ Socials ═══════════════╗
║ Mail           ⇒ insistigator@gmail.com
║ Instagram      ⇒ https://www.instagram.com/crognizant
║ GitHub         ⇒ https://github.com/CROGNIZANT
║ Website        ⇒ https://krishdev.ai.studio
║ XZEE           ⇒ https://xzeeofc.ai.studio
║ Insistor       ⇒ https://insistor.ai.studio
╚═══════════════════════╝

╔═ Debug ═══════════════╗
║ You can access the debug mode by adding #debug at the end of the URL and reloading.
║ Press [V] to toggle the free camera.
╚═══════════════════════╝

╔═ About me ════════════╗
║ I care about the details most people don't notice: typography rhythm,
║ interaction timing and the tiny moments that make a product feel alive.
║ Based in India, available worldwide for freelance and creative projects.
╚═══════════════════════╝

╔═ My stack ════════════╗
║ Frontend ⇒ HTML, CSS, JavaScript, TypeScript, React, Next.js
║ Motion   ⇒ GSAP, Lenis, WebGL, physics-based interaction
║ Design   ⇒ Figma, typography, layout systems, accessible UI
╚═══════════════════════╝

╔═ My work ═════════════╗
║ XZEE, Spendtracker App, Insistor Studio and Margaret School.
║ Lab: interactive sandbox and repositories.
║ More at https://krishdev.ai.studio/
╚═══════════════════════╝

╔═ Get in touch ════════╗
║ Instagram ⇒ https://www.instagram.com/crognizant
║ Email     ⇒ insistigator@gmail.com
╚═══════════════════════╝
`
let finalText = ''
let finalStyles = []
const stylesSet = {
    letter: 'color: #ffffff; font: 400 1em monospace;',
    pipe: 'color: #D66FFF; font: 400 1em monospace;',
}
let currentStyle = null
for(let i = 0; i < text.length; i++)
{
    const char = text[i]

    const style = char.match(/[╔║═╗╚╝╔╝]/) ? 'pipe' : 'letter'
    if(style !== currentStyle)
    {
        currentStyle = style
        finalText += '%c'

        finalStyles.push(stylesSet[currentStyle])
    }
    finalText += char
}

export default [finalText, ...finalStyles]
