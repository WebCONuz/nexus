"use client";

import { useEffect, useRef, useState } from "react";
import { explorer, useProfileStore } from "@/entities/explorer";
import { useTranslation } from "@/features/settings";
import { ArrowRightIcon } from "@/shared/icons";
import { Button, Modal, toast } from "@/shared/ui";
import { CARD_SIZE, drawShareCard } from "../model/share-card";

const FILE_NAME = "nexus-explorer.png";

const toFile = (canvas: HTMLCanvasElement) =>
  new Promise<File>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(new File([blob], FILE_NAME, { type: "image/png" }));
      else reject(new Error("The canvas returned no picture"));
    }, "image/png");
  });

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareDialog(props: DialogProps) {
  const { t } = useTranslation();
  return (
    <Modal
      {...props}
      title={t("Share card")}
      description={t("Your Explorer card, ready to send.")}
      className="max-w-2xl"
    >
      <ShareCard />
    </Modal>
  );
}

function ShareCard() {
  const { t, language } = useTranslation();
  const name = useProfileStore((state) => state.name);
  const motto = useProfileStore((state) => state.motto);
  const avatar = useProfileStore((state) => state.avatar);
  const canvas = useRef<HTMLCanvasElement>(null);
  // Made ahead of the click: Safari only shares while the click is still being handled.
  const [file, setFile] = useState<File>();

  useEffect(() => {
    let current = true;
    const draw = async (target: HTMLCanvasElement) => {
      await drawShareCard(target, { name, motto, avatar });
      const picture = await toFile(target);
      if (current) setFile(picture);
    };
    if (canvas.current) {
      draw(canvas.current).catch((error: unknown) => console.error("Share card failed", error));
    }
    return () => {
      current = false;
    };
  }, [name, motto, avatar]);

  // Desktop browsers often share links only, so ask for this very file.
  const canShare = file !== undefined && navigator.canShare?.({ files: [file] }) === true;

  const download = () => {
    if (!file) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = FILE_NAME;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const share = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: `${name} · NEXUS` });
    } catch (error) {
      // Closing the system dialog is a choice, not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast({ title: t("The card could not be shared") });
    }
  };

  return (
    <div lang={language} className="space-y-5 overflow-y-auto p-6">
      <canvas
        ref={canvas}
        {...CARD_SIZE}
        role="img"
        aria-label={`${name}, ${explorer.rank.title}`}
        className="h-auto w-full rounded-lg border border-line-subtle bg-scene"
      />
      <div className="flex flex-wrap justify-end gap-3">
        {canShare && (
          <Button variant="glass" size="sm" icon={ArrowRightIcon} onClick={share}>
            {t("Share")}
          </Button>
        )}
        <Button size="sm" loading={!file} onClick={download}>
          {t("Download PNG")}
        </Button>
      </div>
    </div>
  );
}
