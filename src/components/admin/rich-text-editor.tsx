"use client";

import { useCallback, useEffect, useRef } from "react";
import type Quill from "quill";
import { fileUrl } from "@/lib/files";

interface RichTextEditorProps {
    /** HTML initial, lu au montage uniquement. Pour réinitialiser : remonter via `key`. */
    readonly value: string;
    readonly onChange: (html: string) => void;
    /** Upload une image et renvoie la clé R2 ; l'URL finale est construite ici. */
    readonly onUploadImage?: (file: File) => Promise<string | null>;
    readonly placeholder?: string;
    /** Affiche le bouton « image » + le redimensionnement (false pour l'édition). */
    readonly withImage?: boolean;
}

const TOOLBAR_FULL = [
    [{ header: [1, 2, false] }],
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ align: [] }],
    [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
    ["link", "image"],
    ["clean"],
];

const TOOLBAR_MINIMAL = [
    [{ header: [1, 2, false] }],
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ align: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link"],
    ["clean"],
];


type QuillModules = {
    toolbar: {
        container: unknown[];
        handlers?: Record<string, () => void>;
    };
    blotFormatter?: Record<string, never>;
};

export function RichTextEditor({
    value,
    onChange,
    onUploadImage,
    placeholder,
    withImage = true,
}: RichTextEditorProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    // `any` : Quill est chargé dynamiquement (pas de type statique à cet endroit).
    const quillRef = useRef<Quill | null>(null);

    // Toujours appeler les dernières versions des callbacks, sans redémarrer Quill.
    const onChangeRef = useRef(onChange);
    const uploadRef = useRef(onUploadImage);
    useEffect(() => {
        onChangeRef.current = onChange;
        uploadRef.current = onUploadImage;
    });

    // Ta logique exacte : uploader d'abord, insérer l'URL ensuite.
    const imageHandler = useCallback(() => {
        const quill = quillRef.current;
        if (!quill) return;
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            const key = await uploadRef.current?.(file);
            if (!key) return;
            const url = fileUrl(key);
            if (!url) return;
            const range = quill.getSelection() ?? { index: quill.getLength(), length: 0 };
            quill.insertEmbed(range.index, "image", url);
            quill.setSelection(range.index + 1, 0);
        };
        input.click();
    }, []);

    useEffect(() => {
        let disposed = false;
        const container = containerRef.current;
        if (!container) return;

        (async () => {
            const [{ default: QuillCtor }, { default: BlotFormatter }] = await Promise.all([
                import("quill"),
                import("quill-blot-formatter"),
            ]);
            QuillCtor.register("modules/blotFormatter", BlotFormatter);
            if (disposed || !containerRef.current) return;

            const modules: QuillModules = withImage
                ? {
                      toolbar: { container: TOOLBAR_FULL, handlers: { image: imageHandler } },
                      blotFormatter: {},
                  }
                : { toolbar: { container: TOOLBAR_MINIMAL } };

            const quill = new QuillCtor(containerRef.current, {
                theme: "snow",
                placeholder: placeholder ?? "",
                modules,
            });
            quillRef.current = quill;

            // HTML initial sans déclencher d'événement.
            if (value) quill.clipboard.dangerouslyPasteHTML(value, "silent");

            quill.on("text-change", () => {
                onChangeRef.current(quill.root.innerHTML);
            });
        })();

        return () => {
            disposed = true;
            const quill = quillRef.current;
            quillRef.current = null;
            if (quill) (quill as unknown as {
                destroy?: () => void
            }).destroy?.();
            container.innerHTML = ""; // filet de sécurité si la toolbar n'est pas retirée par destroy()
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div ref={containerRef} />;
}