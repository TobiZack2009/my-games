
const fs = require('fs').promises;
const path = require('path');
const rollup = require('rollup');
const terser = require('@rollup/plugin-terser');
const resolve = require('@rollup/plugin-node-resolve').default;
const commonjs = require('@rollup/plugin-commonjs');

const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp',];
const audioExtensions = ['.mp3', '.wav', '.ogg', '.opus'];

async function getFiles(dir) {
    const dirents = await fs.readdir(dir, { withFileTypes: true });
    const files = await Promise.all(dirents.map((dirent) => {
        const res = path.resolve(dir, dirent.name);
        return dirent.isDirectory()  ? getFiles(res) : res;
    }));
    return Array.prototype.concat(...files);
}

/**
 * Removes all text between two specified strings (inclusive of the delimiters) from a string.
 *
 * @param {string} originalString The string to modify.
 * @param {string} startString The starting delimiter.
 * @param {string} endString The ending delimiter.
 * @returns {string} The modified string with the text between the delimiters removed.
 */
function removeTextBetweenStrings(originalString, startString, endString) {
  const escapedStart = startString.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedEnd = endString.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`${escapedStart}[\\s\\S]*?${escapedEnd}`, 'g');
  return originalString.replace(regex, '');
}

async function build() {
    try {
        // 1. Read index.html template, and remove occurences of the redirect.
        let html = await fs.readFile('index.html', 'utf-8');
        html=removeTextBetweenStrings(html,'<!--DEBUG-->','<!--/DEBUG-->')

        // 2. Bundle and minify JavaScript
        const bundle = await rollup.rollup({
            input: 'src/app.js',
            plugins: [
                resolve(),
                commonjs(),
                terser()
            ]
        });
        const { output } = await bundle.generate({
            format: 'iife',
            name: 'game'
        });
        const jsCode = output[0].code;

        // 3. Read and inline CSS
        const css = await fs.readFile('src/style.css', 'utf-8');
        html = html.replace('<!--STYLES-->', `<style>${css}</style>`);

        // 4. Read and encode images
        const files = [...(await getFiles(path.join(__dirname, '../assets')))];

        const imageFiles = files.filter(file => imageExtensions.some(ext => file.endsWith(ext)));
        const imageData={}
        for (const imageFile of imageFiles) {
            const imageBase64 = await fs.readFile(imageFile, 'base64');
            const ext = path.extname(imageFile).substring(1);
            let key = path.basename(imageFile, path.extname(imageFile));
            if(imageFile.includes('flappy bird')) key="flappy bird/"+key
            const dataUrl = `data:image/${ext};base64,${imageBase64}`;
            imageData[key]=dataUrl;

            
        }

        // 5. Read and encode audio.
        const audioFiles = files.filter(file => audioExtensions.some(ext => file.endsWith(ext)));
        const audioData = {};
        for (const audioFile of audioFiles) {
            const audioBuffer = await fs.readFile(audioFile);
            const key = path.basename(audioFile, path.extname(audioFile));
            audioData[key] = Array.from(new Uint8Array(audioBuffer));
        }
        const audioScript = `
<script>window.audioData = ${JSON.stringify(audioData)};</script>
`;
const imgScript=`
<script>window.imageData = ${JSON.stringify(imageData)};</script>
`
        html = html.replace('<!--SCRIPTS-->', `${audioScript}${imgScript}<script>${jsCode}</script>`);


        // 6. Write the final HTML file
        await fs.mkdir('dist', { recursive: true });
        await fs.writeFile('dist/index.html', html, 'utf-8');

      

        console.log('Build successful! Your game is ready in dist/index.html');

    } catch (error) {
        console.error('Build failed:', error);
    }
}

build();
