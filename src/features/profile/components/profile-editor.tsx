"use client";

import Image from "next/image";
import { useId, useState, type ComponentProps, type FormEvent } from "react";
import { avatarKeys, profileSchema, useProfileStore } from "@/entities/explorer";
import { assets, getAsset } from "@/shared/config/assets";
import { messages } from "@/shared/i18n";
import { UserIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";
import { Button, Modal, toast } from "@/shared/ui";
import type { DialogProps } from "./share-dialog";

const { edit, editor: texts } = messages.profile;

export function ProfileEditor(props: DialogProps) {
  return (
    <Modal {...props} title={edit}>
      {/* Mounted with the dialog, so it always starts from the stored profile. */}
      <EditorForm onClose={() => props.onOpenChange(false)} />
    </Modal>
  );
}

function EditorForm({ onClose }: { onClose: () => void }) {
  const { name, motto, avatar, update } = useProfileStore();
  const [draft, setDraft] = useState({ name, motto, avatar });
  // The length limits are on the inputs, so a short name is all that can go wrong.
  const [invalid, setInvalid] = useState(false);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const parsed = profileSchema.safeParse(draft);
    setInvalid(!parsed.success);
    if (!parsed.success) return;
    update(parsed.data);
    toast({ title: texts.updated, icon: UserIcon });
    onClose();
  };

  return (
    <form noValidate onSubmit={save} data-lenis-prevent className="space-y-6 overflow-y-auto p-6">
      <TextField
        label={texts.name}
        hint={texts.nameHint}
        invalid={invalid}
        value={draft.name}
        maxLength={24}
        autoComplete="nickname"
        onChange={(event) => setDraft({ ...draft, name: event.target.value })}
      />
      <TextField
        label={texts.motto}
        hint={texts.mottoHint}
        value={draft.motto}
        maxLength={80}
        onChange={(event) => setDraft({ ...draft, motto: event.target.value })}
      />
      <fieldset>
        <legend className="type-label-m">{texts.portrait}</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {avatarKeys.map((key) => {
            const { src, position } = getAsset(key);
            return (
              <label
                key={key}
                className="relative size-14 cursor-pointer rounded-full ring-offset-3 ring-offset-panel has-checked:ring-2 has-checked:ring-signal has-focus-visible:outline-2 has-focus-visible:outline-offset-6 has-focus-visible:outline-signal"
              >
                <input
                  type="radio"
                  name="avatar"
                  value={key}
                  checked={draft.avatar === key}
                  onChange={() => setDraft({ ...draft, avatar: key })}
                  // The first place it stands for. The rest lists where else it is used.
                  aria-label={assets[key].subject}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                <Image
                  src={src}
                  alt=""
                  width={56}
                  height={56}
                  style={{ objectPosition: position }}
                  className="size-14 rounded-full object-cover"
                />
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="flex justify-end gap-3">
        <Button variant="glass" size="sm" onClick={onClose}>
          {texts.cancel}
        </Button>
        <Button type="submit" size="sm">
          {texts.save}
        </Button>
      </div>
    </form>
  );
}

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
  hint: string;
  invalid?: boolean;
}

function TextField({ label, hint, invalid = false, ...props }: TextFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="type-label-m">
        {label}
      </label>
      <input
        id={id}
        type="text"
        aria-describedby={`${id}-hint`}
        aria-invalid={invalid}
        className="mt-2 h-11 w-full rounded-md border border-line bg-ink/3 px-4 outline-none type-body-m focus:border-signal/60 aria-invalid:border-restricted"
        {...props}
      />
      <p
        id={`${id}-hint`}
        role={invalid ? "alert" : undefined}
        className={cn("mt-1.5 type-body-s", invalid ? "text-restricted" : "text-ink-muted")}
      >
        {hint}
      </p>
    </div>
  );
}
