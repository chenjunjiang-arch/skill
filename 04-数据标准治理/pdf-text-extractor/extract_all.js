const fs = require('fs');
const pdfjs = require('pdfjs-dist');
const tesseract = require('tesseract.js');

async function extractAllPages(pdfPath, maxPages = 20) {
  const fileData = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjs.getDocument(fileData);
  const pdf = await loadingTask.promise;
  
  const totalPages = Math.min(pdf.numPages, maxPages);
  let allText = '';
  
  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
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
    
    allText += `\n===== Page ${i} =====\n` + text;
    
    if (text.includes('6930')) {
      console.log(`Found '6930' on page ${i}`);
    }
  }
  
  fs.writeFileSync('full_text.txt', allText);
  console.log(`Extracted ${totalPages} pages to full_text.txt`);
  
  // Search for 6930
  const lines = allText.split('\n');
  const matchLines = lines.filter(line => line.includes('6930'));
  console.log('\nLines containing 6930:');
  matchLines.forEach(line => console.log(line));
}

const pdfPath = 'c:/Users/deone/Desktop/案例演示/codecs/US12365130B2_覆层涂覆机及其提供方法.pdf';
extractAllPages(pdfPath, 30).catch(console.error);
