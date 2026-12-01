import { jsPDF } from 'jspdf';
import { lustriaFontBase64 } from '../assets/fonts/lustriaBase64';

// Import high-resolution image assets
import leftbaseImg from '../assets/png/leftbase.png';
import ruLogoImg from '../assets/png/RU Logo.png';
import webinarLogoImg from '../assets/png/IHAA.png';
import sealImg from '../assets/png/3 2.png';
import watermarkImg from '../assets/png/watermark.png';

// Image data cache to ensure instantaneous generations
const imageCache = new Map();

/**
 * Preload an image URL into a base64 Data URL
 */
async function preloadImage(src) {
  if (imageCache.has(src)) {
    return imageCache.get(src);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      imageCache.set(src, { dataUrl, width: canvas.width, height: canvas.height });
      resolve({ dataUrl, width: canvas.width, height: canvas.height });
    };
    img.onerror = (err) => {
      console.warn('Failed to load image asset for PDF:', src, err);
      resolve(null);
    };
    img.src = src;
  });
}

/**
 * Preload all certificate assets in the background
 */
export async function preloadCertificateAssets() {
  await Promise.all([
    preloadImage(leftbaseImg),
    preloadImage(ruLogoImg),
    preloadImage(webinarLogoImg),
    preloadImage(sealImg),
    preloadImage(watermarkImg),
  ]);
}

/**
 * Generates the vector jsPDF Document matching the Student Frontend certificate
 */
export async function buildCertificateDoc(registration = {}) {
  await new Promise((r) => setTimeout(r, 10));

  const name = registration.fullName || registration.name || 'Participant Name';
  const seminarTitle = registration.seminarTitle || 'FUTURE UNLOCKED';
  const certificateId = registration.certificateId || 'CRT-PENDING';
  const issueDate = registration.issueDate || registration.createdAt
    ? new Date(registration.issueDate || registration.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

  const [leftbase, ruLogo, webinarLogo, seal, watermark] = await Promise.all([
    preloadImage(leftbaseImg),
    preloadImage(ruLogoImg),
    preloadImage(webinarLogoImg),
    preloadImage(sealImg),
    preloadImage(watermarkImg),
  ]);

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: [800, 560],
    compress: true,
  });

  // 1. Embed Lustria Font
  try {
    doc.addFileToVFS('Lustria-Regular.ttf', lustriaFontBase64);
    doc.addFont('Lustria-Regular.ttf', 'Lustria', 'normal');
    doc.setFont('Lustria', 'normal');
  } catch (fontErr) {
    console.warn('Could not register Lustria font, fallback to times:', fontErr);
    doc.setFont('times', 'normal');
  }

  // 2. Left Decorative Swirl
  if (leftbase?.dataUrl) {
    doc.addImage(leftbase.dataUrl, 'PNG', -28, 9, 495, 550, undefined, 'FAST');
  }

  // 3. Watermark
  if (watermark?.dataUrl) {
    try {
      doc.setGState(new doc.GState({ opacity: 0.12 }));
      const wmWidth = 560;
      const wmHeight = 320;
      doc.addImage(watermark.dataUrl, 'PNG', 400 - wmWidth / 2, 280 - wmHeight / 2, wmWidth, wmHeight, undefined, 'FAST');
      doc.setGState(new doc.GState({ opacity: 1.0 }));
    } catch {
      doc.addImage(watermark.dataUrl, 'PNG', 400 - 280, 280 - 160, 560, 320, undefined, 'FAST');
    }
  }

  // 4. Inner Green Border
  doc.setDrawColor(45, 160, 0); // #2DA000
  doc.setLineWidth(3);
  doc.rect(40, 40, 720, 480);

  // 5. Header Logos & Divider
  if (ruLogo?.dataUrl) {
    const ruH = 80;
    const ruW = ruLogo.width && ruLogo.height ? (ruLogo.width / ruLogo.height) * ruH : 98.5;
    const ruX = 400 - 24 - ruW;
    doc.addImage(ruLogo.dataUrl, 'PNG', ruX, 55, ruW, ruH, undefined, 'FAST');
  }

  // Vertical Divider
  doc.setDrawColor(51, 51, 51);
  doc.setLineWidth(2);
  doc.line(400, 62.5, 400, 127.5);

  // Webinar Logo
  if (webinarLogo?.dataUrl) {
    const webH = 80;
    const webW = webinarLogo.width && webinarLogo.height ? (webinarLogo.width / webinarLogo.height) * webH : 74.4;
    const webX = 400 + 24;
    doc.addImage(webinarLogo.dataUrl, 'PNG', webX, 55, webW, webH, undefined, 'FAST');
  }

  // 6. Title: CERTIFICATE OF PARTICIPATION
  doc.setTextColor(5, 0, 62);
  doc.setFont('Lustria', 'normal');
  doc.setFontSize(28.5);
  doc.text('CERTIFICATE OF PARTICIPATION', 400, 204, { align: 'center' });

  // 7. Presented To Section
  doc.setFontSize(16.5);
  doc.text('This certificate is proudly presented to', 400, 258, { align: 'center' });

  // Full Name + underline
  doc.setFontSize(17.5);
  doc.text(name, 400, 298, { align: 'center' });
  doc.setDrawColor(5, 0, 62);
  doc.setLineWidth(1.5);
  doc.line(400 - 140, 306, 400 + 140, 306);

  // Subtitle
  doc.setFontSize(16.5);
  doc.text('for actively participating in', 400, 345, { align: 'center' });

  // Seminar Title + underline
  doc.setFontSize(13.5);
  doc.text(seminarTitle, 400, 384, { align: 'center', maxWidth: 410 });
  doc.line(400 - 210, 392, 400 + 210, 392);

  // 8. Seal
  if (seal?.dataUrl) {
    doc.addImage(seal.dataUrl, 'PNG', 345, 422, 110, 78, undefined, 'FAST');
  }

  // 9. Footer: Certificate ID & Issue Date
  doc.setFontSize(9.75);
  doc.text(`Certificate ID: ${certificateId}`, 55, 516, { align: 'left' });
  doc.text(`Issue Date: ${issueDate}`, 745, 516, { align: 'right' });

  return doc;
}

/**
 * Triggers PDF download
 */
export async function generateCertificatePDF(registration) {
  const doc = await buildCertificateDoc(registration);
  const certId = registration?.certificateId || 'certificate';
  doc.save(`Certificate-${certId}.pdf`);
  return doc;
}

/**
 * Returns raw Blob
 */
export async function getCertificatePDFBlob(registration) {
  const doc = await buildCertificateDoc(registration);
  return doc.output('blob');
}

/**
 * Returns Data URL for inline preview
 */
export async function getCertificateDataUrl(registration) {
  const doc = await buildCertificateDoc(registration);
  return doc.output('datauristring');
}
