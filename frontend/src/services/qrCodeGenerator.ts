// QR Code generation utility
// For a full implementation, consider using libraries like 'qrcode' or 'qr-code-generator'
// This is a placeholder implementation that would need a proper QR library

export interface QRCodeOptions {
  size?: number;
  margin?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

export interface QRCodeData {
  productId: string;
  url: string;
  qrCodeDataUrl?: string;
  generatedAt: string;
}

class QRCodeGenerator {
  // Generate QR code data URL by calling backend API
  async generateQRCode(productId: string, options: QRCodeOptions = {}): Promise<string> {
    try {
      // Import the API service dynamically to avoid circular dependency
      const { qrAPI } = await import('./api');
      
      // Call backend to generate QR code
      const response = await qrAPI.generateQR(productId, 'data');
      
      // Backend returns QR code as PNG data URL
      const responseData = response.data as any;
      if (responseData.success && responseData.data?.qrCode) {
        return responseData.data.qrCode;
      }
      
      throw new Error('Failed to generate QR code from backend');
    } catch (error) {
      console.error('QR generation error:', error);
      // Fallback to placeholder if backend fails
      return this.generatePlaceholderQR(productId, options);
    }
  }
  
  // Fallback placeholder QR generation
  private generatePlaceholderQR(productId: string, options: QRCodeOptions = {}): string {
    const size = options.size || 200;
    const darkColor = options.color?.dark || '#000000';
    const lightColor = options.color?.light || '#ffffff';
    
    // Simple placeholder QR code SVG pattern
    const qrSvg = `
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="${lightColor}"/>
        <!-- Placeholder QR code pattern -->
        <rect x="0" y="0" width="28" height="28" fill="${darkColor}"/>
        <rect x="7" y="7" width="14" height="14" fill="${lightColor}"/>
        <rect x="${size-28}" y="0" width="28" height="28" fill="${darkColor}"/>
        <rect x="${size-21}" y="7" width="14" height="14" fill="${lightColor}"/>
        <rect x="0" y="${size-28}" width="28" height="28" fill="${darkColor}"/>
        <rect x="7" y="${size-21}" width="14" height="14" fill="${lightColor}"/>
        
        <!-- Center pattern -->
        <rect x="${(size/2)-14}" y="${(size/2)-14}" width="28" height="28" fill="${darkColor}"/>
        <rect x="${(size/2)-7}" y="${(size/2)-7}" width="14" height="14" fill="${lightColor}"/>
        
        <!-- Random pattern for demo -->
        ${Array.from({length: 10}, (_, i) => 
          `<rect x="${(i * 20) % (size-20)}" y="${((i * 30) % (size-30)) + 35}" width="7" height="7" fill="${darkColor}"/>`
        ).join('')}
        
        <!-- Product ID text -->
        <text x="${size/2}" y="${size-10}" text-anchor="middle" font-family="monospace" font-size="8" fill="${darkColor}">
          ${productId}
        </text>
      </svg>
    `;
    
    // Convert SVG to data URL synchronously for fallback
    const svgBase64 = btoa(qrSvg);
    return `data:image/svg+xml;base64,${svgBase64}`;
  }

  // Generate complete QR code data
  async generateQRData(productId: string, options: QRCodeOptions = {}): Promise<QRCodeData> {
    const traceabilityUrl = `${window.location.origin}/trace/${productId}`;
    const qrCodeDataUrl = await this.generateQRCode(productId, options);
    
    return {
      productId,
      url: traceabilityUrl,
      qrCodeDataUrl,
      generatedAt: new Date().toISOString()
    };
  }

  // Download QR code as image
  async downloadQRCode(productId: string, filename?: string): Promise<void> {
    const qrData = await this.generateQRData(productId);
    
    if (qrData.qrCodeDataUrl) {
      const link = document.createElement('a');
      link.href = qrData.qrCodeDataUrl;
      link.download = filename || `qr-code-${productId}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // Print QR code
  async printQRCode(productId: string, productName?: string): Promise<void> {
    const qrData = await this.generateQRData(productId);
    
    if (qrData.qrCodeDataUrl) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>QR Code - ${productName || productId}</title>
              <style>
                body {
                  margin: 0;
                  padding: 20px;
                  font-family: Arial, sans-serif;
                  text-align: center;
                }
                .qr-container {
                  max-width: 400px;
                  margin: 0 auto;
                  padding: 20px;
                  border: 2px solid #ccc;
                  border-radius: 10px;
                }
                .qr-code {
                  max-width: 100%;
                  height: auto;
                  margin: 20px 0;
                }
                .product-info {
                  margin-top: 20px;
                  font-size: 14px;
                  color: #666;
                }
                @media print {
                  body { margin: 0; padding: 10px; }
                  .qr-container { border: 1px solid #000; }
                }
              </style>
            </head>
            <body>
              <div class="qr-container">
                <h2>${productName || 'Product'}</h2>
                <img src="${qrData.qrCodeDataUrl}" alt="QR Code" class="qr-code" />
                <div class="product-info">
                  <p><strong>Product ID:</strong> ${productId}</p>
                  <p><strong>Scan for Traceability:</strong></p>
                  <p style="font-size: 12px; word-break: break-all;">${qrData.url}</p>
                  <p><strong>Generated:</strong> ${new Date(qrData.generatedAt).toLocaleString()}</p>
                </div>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 500);
      }
    }
  }
}

export const qrCodeGenerator = new QRCodeGenerator();

export default qrCodeGenerator;