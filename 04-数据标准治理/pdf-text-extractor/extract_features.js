const fs = require('fs');
const pdfjs = require('pdfjs-dist');
const tesseract = require('tesseract.js');

async function extractPages(pdfPath, pageNums) {
  const fileData = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjs.getDocument(fileData);
  const pdf = await loadingTask.promise;
  
  let results = {};
  
  for (const pageNum of pageNums) {
    const page = await pdf.getPage(pageNum);
    const scale = 2;
    const viewport = page.getViewport({ scale });
    
    const { createCanvas } = require('canvas');
    const canvas = createCanvas(viewport.width, viewport.height);
    const context = canvas.getContext('2d');
    
    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;
    
    const imageBuffer = canvas.toBuffer('image/png');
    const { data: { text } } = await tesseract.recognize(imageBuffer, 'eng+chi_sim');
    results[pageNum] = text;
  }
  
  return results;
}

const pdfPath = 'c:/Users/deone/Desktop/案例演示/codecs/US12365130B2_覆层涂覆机及其提供方法.pdf';

// Extract pages 1-5 (title/abstract), 10-15 (detailed description)
extractPages(pdfPath, [2, 3, 4, 5, 10, 11, 12]).then(results => {
  console.log('=== Page 2 ===');
  console.log(results[2]);
  console.log('\n=== Page 3 ===');
  console.log(results[3]);
  console.log('\n=== Page 10 ===');
  console.log(results[10]);
}).catch(console.error);
