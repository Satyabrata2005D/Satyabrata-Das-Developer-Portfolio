import { useCallback, useState } from 'react';
import { DOCUMENT_LIBRARY } from '../data/documents';
import type { DocumentPreviewPayload } from '../types/portfolio';

export function useDocumentModal() {
  const [activeDocument, setActiveDocument] =
    useState<DocumentPreviewPayload | null>(null);

  const openDocumentById = useCallback((documentId: string) => {
    const payload = DOCUMENT_LIBRARY[documentId];
    if (payload) {
      setActiveDocument(payload);
    }
  }, []);

  const openDocument = useCallback((payload: DocumentPreviewPayload) => {
    setActiveDocument(payload);
  }, []);

  const closeDocument = useCallback(() => {
    setActiveDocument(null);
  }, []);

  return { activeDocument, openDocumentById, openDocument, closeDocument };
}
