import React, { useState, useEffect } from 'react';
import { qrCodeGenerator, QRCodeData } from '../../services/qrCodeGenerator';
import { toast } from 'react-toastify';

interface QRCodeDisplayProps {
  productId: string;
  productName?: string;
  size?: number;
  showActions?: boolean;
  className?: string;
}

const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  productId,
  productName,
  size = 200,
  showActions = true,
  className = ''
}) => {
  const [qrData, setQrData] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    generateQRCode();
  }, [productId, size]);

  const generateQRCode = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await qrCodeGenerator.generateQRData(productId, { size });
      setQrData(data);
    } catch (err) {
      console.error('Error generating QR code:', err);
      setError('Failed to generate QR code');
      toast.error('Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      await qrCodeGenerator.downloadQRCode(productId, `${productName || productId}-qr-code`);
      toast.success('QR code downloaded successfully!');
    } catch (err) {
      console.error('Error downloading QR code:', err);
      toast.error('Failed to download QR code');
    }
  };

  const handlePrint = async () => {
    try {
      await qrCodeGenerator.printQRCode(productId, productName);
      toast.success('Opening print dialog...');
    } catch (err) {
      console.error('Error printing QR code:', err);
      toast.error('Failed to print QR code');
    }
  };

  const handleCopyUrl = async () => {
    if (qrData?.url) {
      try {
        await navigator.clipboard.writeText(qrData.url);
        toast.success('Traceability URL copied to clipboard!');
      } catch (err) {
        console.error('Error copying URL:', err);
        toast.error('Failed to copy URL');
      }
    }
  };

  if (loading) {
    return (
      <div className={`qr-code-display text-center ${className}`}>
        <div className="d-flex flex-column align-items-center justify-content-center" style={{ height: size }}>
          <div className="spinner-border text-primary mb-2" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <small className="text-muted">Generating QR code...</small>
        </div>
      </div>
    );
  }

  if (error || !qrData) {
    return (
      <div className={`qr-code-display text-center ${className}`}>
        <div className="alert alert-warning" style={{ minHeight: size }}>
          <div className="d-flex flex-column align-items-center justify-content-center h-100">
            <i className="bi bi-exclamation-triangle display-4 text-warning mb-2"></i>
            <p className="mb-2">{error || 'QR code not available'}</p>
            <button className="btn btn-sm btn-outline-primary" onClick={generateQRCode}>
              <i className="bi bi-arrow-clockwise me-1"></i>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`qr-code-display ${className}`}>
      {/* QR Code Image */}
      <div className="text-center mb-3">
        <div className="border rounded p-3 bg-white d-inline-block">
          <img 
            src={qrData.qrCodeDataUrl} 
            alt={`QR Code for ${productName || productId}`}
            style={{ width: size, height: size }}
            className="img-fluid"
          />
        </div>
      </div>

      {/* Product Info */}
      <div className="text-center mb-3">
        {productName && (
          <h6 className="fw-bold text-dark mb-1">{productName}</h6>
        )}
        <small className="text-muted d-block">Product ID: <code>{productId}</code></small>
        <small className="text-muted">Scan for complete traceability</small>
      </div>

      {/* Action Buttons */}
      {showActions && (
        <div className="d-flex flex-column gap-2">
          <button 
            className="btn btn-primary btn-sm"
            onClick={handleCopyUrl}
            title="Copy traceability URL"
          >
            <i className="bi bi-link-45deg me-2"></i>
            Copy Traceability URL
          </button>
          
          <div className="d-flex gap-2">
            <button 
              className="btn btn-outline-secondary btn-sm flex-fill"
              onClick={handleDownload}
              title="Download QR code"
            >
              <i className="bi bi-download me-1"></i>
              Download
            </button>
            
            <button 
              className="btn btn-outline-secondary btn-sm flex-fill"
              onClick={handlePrint}
              title="Print QR code"
            >
              <i className="bi bi-printer me-1"></i>
              Print
            </button>
          </div>
        </div>
      )}

      {/* QR Details */}
      {qrData.generatedAt && (
        <div className="mt-3 pt-2 border-top">
          <small className="text-muted">
            Generated: {new Date(qrData.generatedAt).toLocaleString()}
          </small>
        </div>
      )}
    </div>
  );
};

export default QRCodeDisplay;