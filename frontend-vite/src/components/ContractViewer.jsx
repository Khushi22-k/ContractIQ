import React from 'react';
import './ContractViewer.css';

const ContractViewer = () => {
  const sampleContract = `
This is a sample contract text.

1. Payment Terms: The freelancer will be paid $5000 upon completion.

2. Termination: Either party can terminate with 30 days notice.

3. Liability: The company is not liable for indirect damages.

4. Confidentiality: Both parties agree to keep information confidential.

5. Governing Law: This contract is governed by the laws of California.
  `;

  return (
    <div className="contract-viewer">
      <h3>Contract Preview</h3>
      <div className="contract-text">
        <pre>{sampleContract}</pre>
      </div>
    </div>
  );
};

export default ContractViewer;
