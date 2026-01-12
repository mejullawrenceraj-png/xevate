import PDFDocument from 'pdfkit';

/**
 * Draw Xebia logo on PDF document
 * Creates the Xebia logo using text and shapes
 */
export const drawXebiaLogo = (doc, x, y, width = 120, height = 40) => {
  // Save current state
  const savedX = doc.x;
  const savedY = doc.y;
  
  // Set purple color (#9333EA - Xebia brand purple)
  doc.fillColor('#9333EA');
  doc.font('Helvetica-Bold');
  
  // Draw large "X" (capital X, larger)
  doc.fontSize(36);
  doc.text('X', x, y);
  
  // Draw "ebia" in smaller font, positioned next to X
  doc.fontSize(22);
  // Calculate width of "X" to position "ebia" correctly
  // Approximate: X is about 28-30 points wide at size 36
  const xWidth = 30;
  doc.text('ebia', x + xWidth, y + 4);
  
  // Restore cursor position
  doc.x = savedX;
  doc.y = savedY;
  
  return { width, height };
};
