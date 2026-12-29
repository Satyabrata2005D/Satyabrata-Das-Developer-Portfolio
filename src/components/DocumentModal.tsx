import {
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DocumentPreviewPayload } from '../types/portfolio';

interface DocumentModalProps {
  document: DocumentPreviewPayload | null;
  onClose: () => void;
}

export function DocumentModal({ document: doc, onClose }: DocumentModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [revealSensitivePdf, setRevealSensitivePdf] = useState(false);

  useEffect(() => {
    setRevealSensitivePdf(false);
  }, [doc?.title]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (doc && !dialog.open) {
      dialog.showModal();
    } else if (!doc && dialog.open) {
      dialog.close();
    }
  }, [doc]);

  const showEmbeddedPdf = Boolean(
    doc?.embedUrl && (!doc.isSensitiveAcademic || revealSensitivePdf)
  );

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="rounded-xl bg-dark-surface-container border border-dark-border text-dark-on-surface p-0 max-w-4xl w-[calc(100%-24px)] max-h-[90vh] overflow-y-auto shadow-2xl"
    >
      {doc && (
        <div className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-dark-border">
            <div className="min-w-0">
              <h2 className="font-body text-title-lg text-dark-on-surface">
                {doc.title}
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                {doc.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="w-9 h-9 rounded-full border border-dark-border flex items-center justify-center text-dark-on-surface hover:border-burnt-orange transition-colors duration-state-change shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </header>

          <div className="flex flex-col gap-gutter-md">
            <div className="rounded-lg bg-dark-surface border border-dark-border p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs text-burnt-orange">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-body text-label-sm uppercase">
                  Document Details • {doc.filename}
                </span>
              </div>
              <p className="font-body text-body-md text-dark-on-surface">
                {doc.description}
              </p>
              {doc.privacyNote && (
                <p className="flex items-start gap-gutter-xs font-body text-xs text-muted-grey mt-1">
                  <ShieldCheck
                    className="w-4 h-4 text-burnt-orange shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{doc.privacyNote}</span>
                </p>
              )}
            </div>

            {/* Verified subject-wise breakdown table */}
            {doc.subjectRows && doc.subjectRows.length > 0 && (
              <div className="rounded-lg border border-dark-border bg-dark-surface overflow-x-auto">
                <table className="w-full text-left font-body text-xs sm:text-body-md border-collapse min-w-[460px]">
                  <thead>
                    <tr className="bg-dark-surface-container-low border-b border-dark-border text-burnt-orange uppercase text-[11px] tracking-wider">
                      {(
                        doc.subjectColumns ?? [
                          'Code',
                          'Subject',
                          'Detail',
                          'Score',
                          'Grade',
                        ]
                      ).map((col) => (
                        <th key={col} className="px-3 py-2.5 font-bold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {doc.subjectRows.map((row) => (
                      <tr
                        key={`${row.code}-${row.name}`}
                        className="border-b border-dark-border/60 last:border-b-0"
                      >
                        <td className="px-3 py-2 font-mono text-[11px] text-orange-glow whitespace-nowrap">
                          {row.code}
                        </td>
                        <td className="px-3 py-2 text-dark-on-surface">
                          {row.name}
                        </td>
                        <td className="px-3 py-2 text-muted-grey whitespace-nowrap tabular-nums">
                          {row.detail}
                        </td>
                        <td className="px-3 py-2 text-dark-on-surface whitespace-nowrap tabular-nums">
                          {row.score}
                        </td>
                        <td className="px-3 py-2 font-bold text-burnt-orange whitespace-nowrap">
                          {row.grade}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {doc.subjectFootnote && (
                  <p className="px-3 py-2 border-t border-dark-border text-xs text-muted-grey bg-dark-surface-container/60">
                    {doc.subjectFootnote}
                  </p>
                )}
              </div>
            )}

            {/* Privacy Gate for Academic PDFs vs. Direct Preview for Resume / Certificates */}
            {doc.isSensitiveAcademic && !revealSensitivePdf && (
              <div className="rounded-lg border border-dashed border-burnt-orange/50 bg-dark-surface/60 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="w-5 h-5 text-burnt-orange shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-body text-body-md text-dark-on-surface font-semibold">
                      Official scanned PDF is hidden by default
                    </p>
                    <p className="font-body text-xs text-dark-on-surface-variant">
                      Marksheets include personal roll/registration numbers.
                      Reveal the PDF only for explicit verification.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealSensitivePdf(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase hover:bg-bright-orange transition-colors shrink-0"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Reveal Official PDF</span>
                </button>
              </div>
            )}

            {showEmbeddedPdf && (
              <div className="flex flex-col gap-2">
                {doc.isSensitiveAcademic && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setRevealSensitivePdf(false)}
                      className="inline-flex items-center gap-1 text-xs uppercase font-bold text-muted-grey hover:text-burnt-orange"
                    >
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hide Official PDF</span>
                    </button>
                  </div>
                )}
                <div className="rounded-lg overflow-hidden border border-dark-border bg-deep-black">
                  <iframe
                    src={doc.embedUrl}
                    title={`PDF preview of ${doc.title}`}
                    className="w-full h-[380px] sm:h-[480px] border-0 bg-soft-white"
                  />
                </div>
              </div>
            )}

            {!showEmbeddedPdf && doc.thumbnailPath && (
              <div className="relative rounded-lg overflow-hidden border border-dark-border bg-soft-white">
                <img
                  src={doc.thumbnailPath}
                  alt={`Blurred preview of ${doc.title}`}
                  className="w-full h-auto max-h-[420px] object-cover object-top mx-auto blur-[8px] scale-105 select-none pointer-events-none"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-deep-black/45 backdrop-blur-[2px] flex flex-col items-center justify-center text-center gap-gutter-xs p-gutter-md">
                  <p className="font-body text-label-sm uppercase text-soft-white">
                    Preview Blurred — Download to View
                  </p>
                  <p className="font-body text-body-md text-warm-ivory/90 max-w-sm">
                    Use the Download PDF button below to inspect the full
                    unblurred document.
                  </p>
                </div>
              </div>
            )}
          </div>

          <footer className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md border-t border-dark-border">
            {doc.downloadUrl &&
              (!doc.isSensitiveAcademic || revealSensitivePdf) && (
                <a
                  href={doc.downloadUrl}
                  download={doc.downloadFilename}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-burnt-orange text-on-burnt-orange font-body text-label-sm uppercase hover:bg-bright-orange transition-colors duration-state-change"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
              )}
            {doc.externalUrl && (
              <a
                href={doc.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-dark-border text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange transition-colors duration-state-change"
              >
                <span>Open Verified Source</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-full border border-dark-border text-dark-on-surface font-body text-label-sm uppercase hover:border-burnt-orange transition-colors duration-state-change"
            >
              Close
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
