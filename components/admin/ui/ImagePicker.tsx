"use client";

import { useRef, useState } from "react";
import { ImagePlus, Images, RefreshCw, Trash2 } from "lucide-react";
import MediaPickerModal from "@/components/admin/media/MediaPickerModal";
import { useCanBrowseMedia } from "@/lib/admin/media";
import { assetUrl } from "@/lib/api/client";

const overlayButton =
  "inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-xs font-semibold shadow-lg transition hover:bg-white disabled:opacity-60";

// Click, drag and drop, or pick from the media library. It only reports the choice; the form
// validates and saves it.
export default function ImagePicker({
  src,
  fileName,
  disabled,
  error,
  onPick,
  onChoose,
  onRemove,
}: {
  /** Preview URL; empty when there is no image */
  src: string;
  /** Set while a newly picked file is waiting to be saved */
  fileName?: string;
  disabled: boolean;
  error?: string;
  onPick: (file: File) => void;
  /** The URL of an image already in the media library */
  onChoose: (url: string) => void;
  onRemove: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const open = () => input.current?.click();
  const canBrowse = useCanBrowseMedia();
  const [browsing, setBrowsing] = useState(false);
  // Only for the caption
  const [chosen, setChosen] = useState("");

  return (
    <>
    <div
      onDragOver={(e) => {
        e.preventDefault(); // without this the browser would open the dropped file
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && !disabled) onPick(file);
      }}
    >
      <input
        ref={input}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // allows picking the same file again
          if (file) onPick(file);
        }}
      />

      {src ? (
        <div
          className={`relative h-48 overflow-hidden rounded-xl bg-slate-100 sm:h-56 dark:bg-slate-800 ${
            dragging ? "ring-4 ring-brand-500/60" : ""
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="Image preview" className="h-full w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-slate-950/80 to-transparent p-3 pt-10">
            <p className="min-w-0 basis-full truncate sm:flex-1 sm:basis-0 text-xs font-medium text-white">
              {fileName
                ? `${fileName} · uploads when you save`
                : chosen && src === assetUrl(chosen)
                  ? "From the media library · applies when you save"
                  : "Current image"}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={open} disabled={disabled} className={`${overlayButton} text-slate-800`}>
                <RefreshCw className="h-3.5 w-3.5" /> Upload new
              </button>
              {canBrowse && (
                <button type="button" onClick={() => setBrowsing(true)} disabled={disabled} className={`${overlayButton} text-slate-800`}>
                  <Images className="h-3.5 w-3.5" /> Library
                </button>
              )}
              <button type="button" onClick={onRemove} disabled={disabled} className={`${overlayButton} text-rose-600`}>
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={open}
          disabled={disabled}
          className={`flex h-44 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-center transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 disabled:opacity-60 ${
            dragging
              ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
              : "border-slate-300 bg-slate-50 hover:border-brand-400 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-brand-500/60 dark:hover:bg-brand-500/5"
          }`}
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-brand-600 shadow-sm dark:bg-slate-900 dark:text-brand-300">
            <ImagePlus className="h-6 w-6" />
          </span>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Drag and drop an image, or <span className="text-brand-600 dark:text-brand-300">browse</span>
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">JPG, PNG, WebP or GIF, up to 10 MB</span>
        </button>
      )}

      {canBrowse && !src && (
        <button
          type="button"
          onClick={() => setBrowsing(true)}
          disabled={disabled}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/5"
        >
          <Images className="h-4 w-4" /> Choose from media library
        </button>
      )}

      {error && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>

    {/* Outside the drop zone: drag events from a portal would still bubble to it */}
    {browsing && (
      <MediaPickerModal
        type="image"
        onClose={() => setBrowsing(false)}
        onSelect={(item) => {
          setChosen(item.url);
          setBrowsing(false);
          onChoose(item.url);
        }}
      />
    )}
    </>
  );
}
