import React, { useState } from 'react';

const ResumeParser = () => {
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState('');

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      setParsedData(null); // Reset previous data
    }
  };

  // Handle the parsing logic
const handleParse = async () => {
    if (!file) {
      setError('Please upload a resume file first.');
      return;
    }

    setIsParsing(true);
    setError('');

    try {
      // 1. Create FormData to send the file
      const formData = new FormData();
      formData.append('resume', file);

      // 2. Send the file to your Node.js backend
      const response = await fetch('http://localhost:8080/api/parse-resume', {
        method: 'POST',
        body: formData,
      });

      // 3. Handle server errors
      if (!response.ok) {
        throw new Error('Server failed to parse the document.');
      }

      // 4. Receive the JSON data
      const data = await response.json();
      setParsedData(data);

    } catch (err) {
      console.error(err);
      setError('An error occurred while parsing the resume.');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '40px auto', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
      <h2>Resume Parser</h2>
      <p style={{ color: '#555' }}>Upload a resume to extract its data into structured JSON.</p>

      {/* Upload Section */}
      <div style={{ marginBottom: '20px', padding: '20px', border: '1px dashed #ccc', borderRadius: '8px' }}>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          style={{ display: 'block', marginBottom: '15px' }}
        />
        <button
          onClick={handleParse}
          disabled={isParsing || !file}
          style={{
            padding: '10px 20px',
            backgroundColor: isParsing || !file ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isParsing || !file ? 'not-allowed' : 'pointer',
            fontWeight: 'bold'
          }}
        >
          {isParsing ? 'Parsing Document...' : 'Extract to JSON'}
        </button>
        {error && <p style={{ color: '#d9534f', marginTop: '10px' }}>{error}</p>}
      </div>

      {/* Display JSON Section */}
      {parsedData && (
        <div style={{ marginTop: '30px' }}>
          <h3>Extracted JSON Data</h3>
          <pre style={{
            backgroundColor: '#1e1e1e',
            color: '#d4d4d4',
            padding: '20px',
            borderRadius: '8px',
            overflowX: 'auto',
            fontSize: '14px',
            lineHeight: '1.5'
          }}>
            {/* JSON.stringify with a space argument of '2' formats it beautifully */}
            {JSON.stringify(parsedData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default ResumeParser;