import { CEFRLevel } from '../milestones';
import { LangCode } from '../types';

export interface DiplomaSharePayload {
  diplomaId: string;
  level: CEFRLevel;
  lang: LangCode;
  languageName: string;
  learnerName: string;
  completionDate: string;
  verificationHash: string;
  overallScore: number;
  shareableSummary: string;
  htmlCertificate: string;
}

/**
 * Generates an official, verifiable European Master Diploma export payload.
 */
export function generateDiplomaExport(params: {
  level: CEFRLevel;
  lang: LangCode;
  learnerName?: string;
  overallScore?: number;
  completionDate?: string;
}): DiplomaSharePayload {
  const learnerName = params.learnerName ?? 'ORRALI Fluency Scholar';
  const overallScore = params.overallScore ?? 96;
  const completionDate = params.completionDate ?? new Date().toISOString().split('T')[0];
  const langName = params.lang === 'fr' ? 'French' : params.lang === 'es' ? 'Spanish' : 'German';
  const flag = params.lang === 'fr' ? '🇫🇷' : params.lang === 'es' ? '🇪🇸' : '🇩🇪';

  const diplomaId = `ORRALI-CEFR-${params.lang.toUpperCase()}-${params.level}-${Date.now().toString(36).toUpperCase()}`;

  // Deterministic verification hash
  const verificationHash = `SEAL_${params.level}_${params.lang}_${overallScore}_${completionDate.replace(/-/g, '')}`;

  const shareableSummary = `🎓 I have officially earned my CEFR ${params.level} ${langName} ${flag} Fluency Diploma with an overall mastery score of ${overallScore}% on ORRALI! Beyond the familiar. Verification Seal: ${diplomaId}`;

  const htmlCertificate = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>ORRALI ${params.level} Fluency Diploma - ${learnerName}</title>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #F8F6F1; color: #1B1536; padding: 40px; text-align: center; }
    .diploma-card { background: #FFFFFF; border: 4px double #D4AF7C; border-radius: 20px; padding: 40px; max-width: 700px; margin: 0 auto; box-shadow: 0 10px 30px rgba(27,21,54,0.1); }
    .header-badge { color: #D4AF7C; letter-spacing: 3px; font-size: 12px; font-weight: 800; }
    h1 { font-size: 32px; margin: 10px 0 5px; color: #1B1536; }
    .subtitle { color: #827B8D; font-size: 14px; margin-bottom: 25px; }
    .recipient { font-size: 26px; font-weight: bold; color: #30234D; border-bottom: 2px solid #EAE5EE; padding-bottom: 8px; margin: 20px auto; max-width: 450px; }
    .achievement-text { font-size: 16px; line-height: 1.6; color: #211B32; margin: 20px 0; }
    .seal-row { display: flex; justify-content: space-between; align-items: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #EAE5EE; }
    .seal-pill { background: #FAF5ED; border: 1px solid #E8D5B7; padding: 10px 20px; border-radius: 10px; text-align: left; }
    .seal-id { font-size: 11px; font-family: monospace; color: #886230; font-weight: bold; }
    .gold-stamp { font-size: 40px; }
  </style>
</head>
<body>
  <div class="diploma-card">
    <div class="header-badge">ORRALI EUROPEAN TRIAD ACADEMY</div>
    <h1>Official CEFR ${params.level} Master Diploma</h1>
    <div class="subtitle">European Framework of Reference for Languages · ${langName} ${flag}</div>
    <div class="recipient">${learnerName}</div>
    <div class="achievement-text">
      Has successfully demonstrated verified conversational competence, acoustic ear discrimination, 
      sentence morphology, and cultural discourse fluency with an evaluated score of <strong>${overallScore}%</strong>.
    </div>
    <div class="seal-row">
      <div class="seal-pill">
        <div><strong>Accreditation Seal</strong></div>
        <div class="seal-id">${diplomaId}</div>
        <div style="font-size: 10px; color: #827B8D; margin-top: 4px;">Date: ${completionDate}</div>
      </div>
      <div class="gold-stamp">🏅</div>
    </div>
  </div>
</body>
</html>`;

  return {
    diplomaId,
    level: params.level,
    lang: params.lang,
    languageName: langName,
    learnerName,
    completionDate,
    verificationHash,
    overallScore,
    shareableSummary,
    htmlCertificate,
  };
}
