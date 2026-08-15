import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import { FormationConfig, Player, Fixture } from '../types';
import { Download, X, Image as ImageIcon, Loader2 } from 'lucide-react';

interface ExportModalProps {
  formation: FormationConfig;
  lineup: Record<string, Player | null>;
  bench: Player[];
  fixture: Fixture | null;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  formation,
  onClose,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImgUrl, setGeneratedImgUrl] = useState<string | null>(null);

  const handleGenerateImage = async () => {
    const pitchElement = document.getElementById('tactical-pitch-export');
    if (!pitchElement) return;

    setIsGenerating(true);
    try {
      const canvas = await html2canvas(pitchElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#001e4d',
      });
      const dataUrl = canvas.toDataURL('image/png');
      setGeneratedImgUrl(dataUrl);
    } catch (err) {
      console.error('Failed to generate lineup canvas:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImgUrl) return;
    const link = document.createElement('a');
    link.download = `Fenerbahce-11-${formation.key}-${new Date().toISOString().split('T')[0]}.png`;
    link.href = generatedImgUrl;
    link.click();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content export-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <ImageIcon size={20} />
            <h2>KADRO GÖRSELİ OLUŞTUR & İNDİR</h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="export-body">
          {!generatedImgUrl ? (
            <div className="export-preview-placeholder">
              <p>Taktik sahanın yüksek çözünürlüklü PNG görselini oluşturmak için butona basın.</p>
              <button
                className="btn btn-primary btn-large"
                onClick={handleGenerateImage}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={18} className="spinning" /> Görsel Hazırlanıyor...
                  </>
                ) : (
                  <>
                    <ImageIcon size={18} /> PNG Görselini Oluştur
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="export-result-container">
              <div className="img-preview-frame">
                <img src={generatedImgUrl} alt="Fenerbahce Lineup Export" />
              </div>

              <div className="export-actions-row">
                <button className="btn btn-secondary" onClick={handleGenerateImage}>
                  Yeniden Oluştur
                </button>
                <button className="btn btn-success" onClick={handleDownload}>
                  <Download size={18} /> Bilgisayara İndir (PNG)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
