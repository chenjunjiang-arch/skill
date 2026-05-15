const fs = require('fs');
const path = require('path');
const pdfjs = require('pdfjs-dist');
const { createCanvas } = require('canvas');

async function extractPageAsImage(pdfPath, pageNum, scale = 2) {
  const fileData = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjs.getDocument(fileData);
  const pdf = await loadingTask.promise;
  
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({ scale });
  
  const canvas = createCanvas(viewport.width, viewport.height);
  const context = canvas.getContext('2d');
  
  await page.render({
    canvasContext: context,
    viewport: viewport
  }).promise;
  
  return canvas.toBuffer('image/png');
}

async function main() {
  const pdfPath = 'c:/Users/deone/Desktop/案例演示/codecs/US12365130B2_覆层涂覆机及其提供方法.pdf';
  
  const fileData = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjs.getDocument(fileData);
  const pdf = await loadingTask.promise;
  
  console.log('PDF Information:');
  console.log('- Number of pages:', pdf.numPages);
  console.log('- Metadata:', JSON.stringify(pdf.info, null, 2));
  
  // Extract first page as image for OCR test
  console.log('\nExtracting first page for OCR...');
  const imageBuffer = await extractPageAsImage(pdfPath, 1, 2);
  fs.writeFileSync('page1.png', imageBuffer);
  console.log('Page 1 saved as page1.png');
  
  // Run OCR on the image
  console.log('Running OCR...');
  const tesseract = require('tesseract.js');
  const { data: { text } } = await tesseract.recognize(imageBuffer, 'eng+chi_sim');
  
  console.log('\n=== OCR Result (First Page) ===');
  console.log(text);
  
  // Save results
  const result = {
    pages: pdf.numPages,
    metadata: pdf.info,
    sampleOCR: text.substring(0, 2000)
  };
  fs.writeFileSync('pdf_info.json', JSON.stringify(result, null, 2));
  console.log('\nResults saved to pdf_info.json');
}

main().catch(console.error);
