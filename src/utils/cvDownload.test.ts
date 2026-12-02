import test from 'node:test';
import assert from 'node:assert/strict';
import { extractDownloadFilename, PORTFOLIO_CV_MODAL_EVENT } from './cvDownload';

test('extractDownloadFilename uses explicit filename or extracts clean asset basename', () => {
  assert.equal(
    extractDownloadFilename('/assets/MD_Ibtashamur_Rahman_CV.pdf', 'MD_Ibtashamur_Rahman_CV.pdf'),
    'MD_Ibtashamur_Rahman_CV.pdf',
  );
  assert.equal(
    extractDownloadFilename('/assets/aistudio/Ibtashamur_Rahman_31aca808.pdf?v=2#page=1'),
    'Ibtashamur_Rahman_31aca808.pdf',
  );
  assert.equal(
    extractDownloadFilename('/assets/MD_Ibtashamur_Rahman_CV.docx', '   '),
    'MD_Ibtashamur_Rahman_CV.docx',
  );
  assert.equal(extractDownloadFilename('/'), 'download');
});

test('cv modal event constant is stable and non-empty', () => {
  assert.equal(PORTFOLIO_CV_MODAL_EVENT, 'portfolio-cv-modal:open');
});
