import React, { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import './IdCard.css';

import logoCircle from '../assets/id-card/university_logowithcircle.png';
import logoWatermark from '../assets/id-card/university_logo.png';
import { resolveAssetUrl } from '../utils/assetUrl';

// CR80, the standard ID card size (ISO/IEC 7810 ID-1), in landscape.
const CARD_MM = { width: 85.6, height: 53.98 };
// Same proportions on screen; must match .id-card-container in IdCard.css.
const CARD_PX = { width: 508, height: 320 };

// Printed cards must always point at the live site, never at a preview domain.
const SITE_ORIGIN = import.meta.env.DEV ? window.location.origin : 'https://soet.ac.in';

const captureCard = async (element) => {
  // Remove the mobile scaling during capture for a clean full-size render
  const currentTransform = element.style.transform;
  element.style.transform = 'none';
  try {
    return await html2canvas(element, {
      useCORS: true,
      scale: 4,
      backgroundColor: '#ffffff',
      logging: false
    });
  } finally {
    element.style.transform = currentTransform;
  }
};

// Format validity date to show only YYYY-MM-DD (remove ISO time e.g. T00:00:00.000Z)
const formatValidUntil = (val) => {
  if (!val) return '';
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.includes('T')) {
      return trimmed.split('T')[0];
    }
    if (trimmed.includes(' ')) {
      return trimmed.split(' ')[0];
    }
    return trimmed;
  }
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  } catch (e) {
    // fallback
  }
  return String(val);
};

export default function IdCard({ student = {} }) {
  const cardRef = useRef(null);
  const backRef = useRef(null);
  const containerWrapperRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [scale, setScale] = useState(1);
  const [qrImage, setQrImage] = useState('');
  const verificationCode = student?.verificationCode;

  // Maintain the fixed card aspect ratio across all devices (Mobile/Tablet/Desktop)
  useEffect(() => {
    const updateScale = () => {
      if (containerWrapperRef.current) {
        const availableWidth = containerWrapperRef.current.clientWidth;
        if (availableWidth > 0 && availableWidth < CARD_PX.width + 20) {
          // Scale smoothly down to fit mobile viewports without moving any internal elements
          const newScale = Math.min(1, Math.max(0.45, (availableWidth - 16) / CARD_PX.width));
          setScale(newScale);
        } else {
          setScale(1);
        }
      }
    };

    updateScale();

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && containerWrapperRef.current) {
      resizeObserver = new ResizeObserver(() => {
        updateScale();
      });
      resizeObserver.observe(containerWrapperRef.current);
    }
    window.addEventListener('resize', updateScale);
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setQrImage('');
    if (verificationCode) {
      QRCode.toDataURL(`${SITE_ORIGIN}/verify/${verificationCode}`, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 480
      })
        .then(url => { if (!cancelled) setQrImage(url); })
        .catch(error => console.error('QR generation error:', error));
    }
    return () => { cancelled = true; };
  }, [verificationCode]);

  const photoUrl = resolveAssetUrl(student?.photo);
  const fileName = `${student?.enrollmentNo || 'student'}_ID_Card`;

  const download = async (type, save) => {
    if (!cardRef.current || !backRef.current) return;
    setDownloading(true);
    try {
      save(await captureCard(cardRef.current), await captureCard(backRef.current));
    } catch (error) {
      console.error(`${type} generation error:`, error);
      alert(`Error downloading ${type}.`);
    }
    setDownloading(false);
  };

  // Page 1 is the front and page 2 the back, ready for a card printer.
  const downloadPDF = () => download('PDF', (front, back) => {
    const size = [CARD_MM.width, CARD_MM.height];
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: size });
    pdf.addImage(front.toDataURL('image/png'), 'PNG', 0, 0, ...size);
    pdf.addPage(size, 'landscape');
    pdf.addImage(back.toDataURL('image/png'), 'PNG', 0, 0, ...size);
    pdf.save(`${fileName}.pdf`);
  });

  // One image with the front above the back.
  const downloadJPEG = () => download('JPEG', (front, back) => {
    const gap = 80;
    const sheet = document.createElement('canvas');
    sheet.width = front.width;
    sheet.height = front.height + gap + back.height;
    const context = sheet.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, sheet.width, sheet.height);
    context.drawImage(front, 0, 0);
    context.drawImage(back, 0, front.height + gap);

    const link = document.createElement('a');
    link.download = `${fileName}.jpg`;
    link.href = sheet.toDataURL('image/jpeg', 0.95);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  const viewportStyle = {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    height: `${Math.round(CARD_PX.height * scale)}px`,
    overflow: 'visible',
    transition: 'height 0.15s ease'
  };
  const cardStyle = {
    transform: scale < 1 ? `scale(${scale})` : 'none',
    transformOrigin: 'top center'
  };

  const cardHeader = (
    <div className="card-header">
      <img src={logoCircle} className="card-logo" crossOrigin="anonymous" alt="Logo" />
      <div className="university-info">
        <div className="university-name">SAMRAT VIKRAMADITYA UNIVERSITY</div>
        <div className="university-school">SCHOOL OF ENGINEERING AND TECHNOLOGY</div>
      </div>
    </div>
  );

  return (
    <div className="id-card-wrapper">
      <div className="download-actions" style={{ marginBottom: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button onClick={downloadPDF} disabled={downloading} className="btn-primary" style={{ padding: '10px 20px', cursor: 'pointer' }}>
          {downloading ? 'Preparing file' : 'Download PDF'}
        </button>
        <button onClick={downloadJPEG} disabled={downloading} className="btn-secondary" style={{ padding: '10px 20px', cursor: 'pointer' }}>
          {downloading ? 'Preparing file' : 'Download JPEG'}
        </button>
      </div>

      <div 
        className="id-card-viewport" 
        ref={containerWrapperRef}
        style={viewportStyle}
      >
        <div 
          className="id-card-container" 
          ref={cardRef}
          style={cardStyle}
        >
          <div className="id-card-watermark" style={{ backgroundImage: `url(${logoWatermark})` }}></div>
          
          <div className="card-front">
            {cardHeader}
            
            <div className="card-content">
              <div className="card-title-inline">STUDENT ID CARD</div>
              <div className="main-content">
                <div className="details-section">
                  <div className="detail-row">
                    <div className="detail-label">Enrollment No.</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.enrollmentNo}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Name</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.name}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Father's Name</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.fatherName}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Course</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.course}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Department</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.department || (student?.branch && student.branch.name)}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Session/Batch</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.sessionBatch}</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Phone No.</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">{student?.phone}</div>
                  </div>
                </div>
                
                <div className="right-section">
                  <div className="validity">
                    <span className="validity-label">Valid upto: </span>
                    <span className="validity-date">{formatValidUntil(student?.validUntil)}</span>
                  </div>
                  <div className="photo-section">
                    <div className="photo-placeholder">
                      {photoUrl ? (
                        <img src={photoUrl} alt="Student" crossOrigin="anonymous" />
                      ) : (
                        <span>PHOTO</span>
                      )}
                    </div>
                  </div>
                  <div className="signature-section">
                    <div className="signature-title">Chief Proctor</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card-footer"></div>
          </div>
        </div>
      </div>

      <div className="id-card-viewport id-card-viewport-back" style={viewportStyle}>
        <div className="id-card-container" ref={backRef} style={cardStyle}>
          <div className="id-card-watermark" style={{ backgroundImage: `url(${logoWatermark})` }}></div>

          <div className="card-front">
            {cardHeader}

            <div className="card-content">
              <div className="card-title-inline">COLLEGE DETAILS</div>
              <div className="main-content">
                <div className="details-section card-back-details">
                  <div className="detail-row">
                    <div className="detail-label">Website</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">soet.ac.in</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Email</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">contact@soet.ac.in</div>
                  </div>
                  <div className="detail-row">
                    <div className="detail-label">Address</div>
                    <div className="detail-separator">:</div>
                    <div className="detail-value">School of Engineering and Technology (SoET), Samrat Vikramaditya University Campus, Dewas Road, Ujjain, Madhya Pradesh 456010</div>
                  </div>
                  <p className="card-back-note">
                    This card is the property of the college. If found, please return it to the address above.
                  </p>
                </div>

                <div className="qr-section">
                  <div className="qr-box">
                    {qrImage
                      ? <img src={qrImage} alt="QR code to verify this ID card" />
                      : <span>QR code is issued after approval</span>}
                  </div>
                  <div className="signature-title">Scan to verify</div>
                </div>
              </div>
            </div>
            <div className="card-footer"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
