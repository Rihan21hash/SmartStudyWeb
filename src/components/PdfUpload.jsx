import { useState } from 'react';

export default function PdfUpload() {
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setFileName(file.name);
    } else {
      alert('Please upload a PDF file');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      setFileName(file.name);
    } else {
      alert('Please upload a PDF file');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="pdf-upload-card">
      <h3>Upload PDF</h3>
      <div
        className={`upload-area ${isDragging ? 'dragging' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          type="file"
          id="pdf-upload"
          accept=".pdf"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <label htmlFor="pdf-upload" className="upload-label">
          <div className="upload-icon">📄</div>
          <button type="button" className="btn btn-primary">
            Upload PDF
          </button>
          <p>Drag & Drop PDF or Click to Upload</p>
        </label>
        {fileName && (
          <div className="uploaded-file">
            <span>✓ {fileName}</span>
          </div>
        )}
      </div>
    </div>
  );
}
