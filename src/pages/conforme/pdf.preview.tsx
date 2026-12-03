/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useRef, useState } from "react";
import { generateConforme } from "@/lib/print";
import { Conforme } from "@/interfaces/requests.interface";
import { PrintButtonOptions } from "./print-button";
import { User } from "@/interfaces/user.interface";
import jsPDF from "jspdf";

interface PDFPreviewProps {
    request_no: string;
    conforme: Conforme;
    options: PrintButtonOptions;
    user?: User;
}

interface PDFPreviewResult {
    jsPDFDoc: jsPDF | undefined
    previewUrl: string | undefined;
    isUpdating: boolean;
    error: Error | null;
}

export function usePDFPreview({
    request_no,
    conforme,
    options,
    user,
}: PDFPreviewProps): PDFPreviewResult {
    const [previewUrl, setPreviewUrl] = useState<string>();
    const [isUpdating, setIsUpdating] = useState(false);
    const [jsPDFDoc, setJSPDFDoc] = useState<jsPDF>()
    const [error, setError] = useState<Error | null>(null);

    const currentUrl = useRef<string>();
    const generationId = useRef(0);

    useEffect(() => {
        const id = ++generationId.current;
        let cancelled = false;

        setIsUpdating(true);
        setError(null);

        const timeout = setTimeout(async () => {
            try {
                const doc = await generateConforme(
                    request_no,
                    conforme,
                    options,
                    user
                );

                if (cancelled || id !== generationId.current) return;

                setJSPDFDoc(doc);

                const blob = doc.output("blob");
                const newUrl = URL.createObjectURL(blob);

                const previousUrl = currentUrl.current;

                currentUrl.current = newUrl;
                setPreviewUrl(newUrl);
                setIsUpdating(false);

                // Revoke the previous PDF after React updates the preview.
                if (previousUrl) {
                    setTimeout(() => {
                        URL.revokeObjectURL(previousUrl);
                    }, 1000);
                }
            } catch (err) {
                if (cancelled || id !== generationId.current) return;

                console.error("PDF preview generation failed:", err);

                setError(
                    err instanceof Error
                        ? err
                        : new Error("Failed to generate PDF preview")
                );

                setIsUpdating(false);
            }
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, [request_no, conforme, options, user]);

    // Cleanup when the component unmounts.
    useEffect(() => {
        return () => {
            generationId.current++;

            if (currentUrl.current) {
                URL.revokeObjectURL(currentUrl.current);
                currentUrl.current = undefined;
            }
        };
    }, []);

    return {
        previewUrl,
        jsPDFDoc,
        isUpdating,
        error,
    };
}
