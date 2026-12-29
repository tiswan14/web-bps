"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Download,
  ExternalLink,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";

type ArsipRowActionProps = {
  id: string;
  hasArsip: boolean;
  fileName?: string | null;
  downloading?: boolean;
  onDownload: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSuccess?: () => void | Promise<void>;
};

export function ArsipRowAction({
  id,
  hasArsip,
  fileName,
  downloading = false,
  onDownload,
  onEdit,
  onDelete,
  onSuccess,
}: ArsipRowActionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 8,
      right: window.innerWidth - rect.right,
    });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setOpen(false);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`/api/surat-keterangan/${id}/arsip`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Gagal mengunggah arsip.");
      }

      await onSuccess?.();
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Gagal mengunggah arsip."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDeleteArsip = async () => {
    setOpen(false);
    if (!confirm("Hapus file arsip dari surat ini?")) return;

    setUploading(true);
    try {
      const res = await fetch(`/api/surat-keterangan/${id}/arsip`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Gagal menghapus arsip.");
      }

      await onSuccess?.();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menghapus arsip.");
    } finally {
      setUploading(false);
    }
  };

  const isBusy = uploading || downloading;

  return (
    <div className="inline-block text-left">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        ref={buttonRef}
        type="button"
        disabled={isBusy}
        onClick={() => {
          updatePosition();
          setOpen((prev) => !prev);
        }}
        title="Aksi"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 disabled:opacity-50"
      >
        {isBusy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MoreHorizontal className="h-4 w-4" />
        )}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: position.top, right: position.right }}
            className="fixed z-50 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg"
          >
            <div className="divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onDownload();
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span>Unduh DOCX</span>
              </button>

              <div>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <Upload className="h-4 w-4 text-slate-500" />
                  <span>{hasArsip ? "Ganti Arsip" : "Unggah Arsip"}</span>
                </button>

                {hasArsip && (
                  <>
                    <a
                      href={`/api/surat-keterangan/${id}/arsip`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      title={fileName || "Lihat arsip"}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
                    >
                      <ExternalLink className="h-4 w-4 text-slate-500" />
                      <span>Lihat Arsip</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleDeleteArsip}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-amber-600 transition hover:bg-amber-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Hapus Arsip</span>
                    </button>
                  </>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onEdit();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil className="h-4 w-4 text-slate-500" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onDelete();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
