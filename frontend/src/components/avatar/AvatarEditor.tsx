"use client";

import React, { useId, useState } from "react";

import type { AvatarConfig } from "@/features/gamification/types";
import { DuoButton } from "@/components/ui/DuoButton";
import { AvatarCharacter } from "./AvatarCharacter";
import {
  areAvatarsEqual,
  BACKGROUND_COLORS,
  BODY_OPTIONS,
  CLOTHING_COLORS,
  EXPRESSION_OPTIONS,
  EYE_COLORS,
  FACIAL_HAIR_COLORS,
  FACIAL_HAIR_OPTIONS,
  GLASSES_COLORS,
  GLASSES_OPTIONS,
  HAIR_COLORS,
  HAIRSTYLE_OPTIONS,
  HEADWEAR_COLORS,
  HEADWEAR_OPTIONS,
  SKIN_TONES,
} from "./avatarOptions";

type AvatarTabId =
  | "skin"
  | "body"
  | "eyes"
  | "hair"
  | "glasses"
  | "facial_hair"
  | "headwear"
  | "clothing"
  | "background";

const TABS: Array<{ id: AvatarTabId; label: string }> = [
  { id: "skin", label: "Skin tone" },
  { id: "body", label: "Body" },
  { id: "eyes", label: "Eyes & expression" },
  { id: "hair", label: "Hair" },
  { id: "glasses", label: "Glasses" },
  { id: "facial_hair", label: "Facial hair" },
  { id: "headwear", label: "Headwear" },
  { id: "clothing", label: "Clothing" },
  { id: "background", label: "Background" },
];

function TabIcon({ id, active }: { id: AvatarTabId; active: boolean }) {
  const stroke = active ? "rgb(var(--color-macaw))" : "rgb(var(--color-wolf))";
  switch (id) {
    case "skin":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M8 10C8 7.8 9.8 6 12 6H16C18.2 6 20 7.8 20 10V11.5C21.2 11.7 22 12.6 22 13.8C22 15 21.1 16 19.9 16C19.6 18.8 17.3 21 14.5 21H13.5C10.7 21 8.4 18.8 8.1 16C6.9 16 6 15 6 13.8C6 12.6 6.8 11.7 8 11.5V10Z" />
        </svg>
      );
    case "body":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="14" cy="7.5" r="2.8" />
          <path
            d="M9.5 13C9.5 11.5 11.2 10.5 14 10.5C16.8 10.5 18.5 11.5 18.5 13L21 21.5H17.5L16.5 17.5V22.5H11.5V17.5L10.5 21.5H7L9.5 13Z"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "eyes":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          aria-hidden="true"
        >
          <ellipse cx="10.5" cy="11.5" rx="2.6" ry="3.8" />
          <ellipse cx="17.5" cy="11.5" rx="2.6" ry="3.8" />
          <circle cx="10.8" cy="11.5" r="0.9" fill={stroke} />
          <circle cx="17.8" cy="11.5" r="0.9" fill={stroke} />
          <path d="M14 15.5C15.5 17.5 16 18.8 15 19.8C14.2 20.5 13 20.2 12.8 19.3C12.7 18.5 13.2 17.2 14 15.5Z" />
        </svg>
      );
    case "hair":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M7 20L19 8C20.5 6.5 22 8 20.5 9.5L8.5 21.5" />
          <path d="M10.5 16.5L13 19M13 14L15.5 16.5M15.5 11.5L18 14M8.5 18.5L11 21" />
        </svg>
      );
    case "glasses":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4.5 12H11.5L11 17.5C10.8 18.8 9.8 19.5 8.5 19.5H6.5C5.2 19.5 4.7 18.5 4.5 17V12Z" />
          <path d="M16.5 12H23.5V17C23.3 18.5 22.8 19.5 21.5 19.5H19.5C18.2 19.5 17.2 18.8 17 17.5L16.5 12Z" />
          <path d="M11.5 13.2H16.5" />
        </svg>
      );
    case "facial_hair":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5.5 15.5C6 18.5 9.5 19.5 12.2 17.5C13.1 16.8 13.7 15.8 14 15C14.3 15.8 14.9 16.8 15.8 17.5C18.5 19.5 22 18.5 22.5 15.5C21 15.5 19.5 14 17.5 12.8C16 12 14.8 12.8 14 13.8C13.2 12.8 12 12 10.5 12.8C8.5 14 7 15.5 5.5 15.5Z" />
        </svg>
      );
    case "headwear":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="14" cy="7" r="1.8" />
          <path d="M7.5 17V14C7.5 10.5 10.3 8.5 14 8.5C17.7 8.5 20.5 10.5 20.5 14V17" />
          <rect x="6.5" y="17" width="15" height="4" rx="2" />
          <path d="M11.5 17V21M16.5 17V21" />
        </svg>
      );
    case "clothing":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9.5 7L6 9.5L8 13L10 12V21H18V12L20 13L22 9.5L18.5 7C17.3 8.5 15.8 9.2 14 9.2C12.2 9.2 10.7 8.5 9.5 7Z" />
        </svg>
      );
    case "background":
      return (
        <svg
          viewBox="0 0 28 28"
          className="w-6 h-6"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5.5" y="7" width="17" height="14" rx="2" />
          <path d="M8.5 18L12.5 13.5L15.5 16.5L17.5 14.5L20 18" />
          <circle cx="10.5" cy="11" r="1" fill={stroke} />
        </svg>
      );
  }
}

function ColorGrid({
  title,
  colors,
  value,
  onSelect,
}: {
  title: string;
  colors: readonly string[];
  value: string;
  onSelect: (hex: string) => void;
}) {
  return (
    <div>
      <h3 className="text-[15px] font-black text-[rgb(var(--color-black-text))] mb-3">{title}</h3>
      <div className="grid grid-cols-6 gap-2.5">
        {colors.map((hex) => {
          const selected = value.toLowerCase() === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              aria-label={`${title} ${hex}`}
              aria-pressed={selected}
              onClick={() => onSelect(hex)}
              className={`h-11 rounded-xl border-2 p-1 transition-all cursor-pointer ${
                selected
                  ? "border-[rgb(var(--color-macaw))] ring-2 ring-[rgb(var(--color-macaw))/0.35] bg-[rgb(var(--color-iguana))/0.3]"
                  : "border-[rgb(var(--color-swan))] hover:border-[rgb(var(--color-hare))]"
              }`}
            >
              <span
                className="block w-full h-full rounded-lg border border-black/10"
                style={{ backgroundColor: hex }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function VariantGrid<T extends string>({
  title,
  options,
  selected,
  renderPreview,
  onSelect,
}: {
  title: string;
  options: Array<{ id: T; label: string }>;
  selected: T;
  renderPreview: (id: T) => React.ReactNode;
  onSelect: (id: T) => void;
}) {
  return (
    <div>
      <h3 className="text-[15px] font-black text-[rgb(var(--color-black-text))] mb-3">{title}</h3>
      <div className="grid grid-cols-3 gap-2.5">
        {options.map((opt) => {
          const isSelected = selected === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              title={opt.label}
              aria-label={`${title}: ${opt.label}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(opt.id)}
              className={`h-24 rounded-xl border-2 p-1.5 flex items-center justify-center overflow-hidden transition-all cursor-pointer ${
                isSelected
                  ? "border-[rgb(var(--color-macaw))] ring-2 ring-[rgb(var(--color-macaw))/0.35] bg-[rgb(var(--color-iguana))/0.4]"
                  : "border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))/0.45] hover:border-[rgb(var(--color-hare))]"
              }`}
            >
              {renderPreview(opt.id)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AvatarEditor({
  savedAvatar,
  initialConfig,
  isSaving,
  onSave,
}: {
  savedAvatar: AvatarConfig | null | undefined;
  initialConfig: AvatarConfig;
  isSaving: boolean;
  onSave: (config: AvatarConfig) => void;
}) {
  const [draft, setDraft] = useState<AvatarConfig>(initialConfig);
  const [activeTab, setActiveTab] = useState<AvatarTabId>("skin");
  const studioId = useId();

  const hasChanges = !savedAvatar || !areAvatarsEqual(draft, savedAvatar);
  const canReset = !areAvatarsEqual(draft, initialConfig);

  const renderTabPanel = () => {
    switch (activeTab) {
      case "skin":
        return (
          <ColorGrid
            title="Skin tone"
            colors={SKIN_TONES}
            value={draft.skin_tone}
            onSelect={(skin_tone) => setDraft((prev) => ({ ...prev, skin_tone }))}
          />
        );

      case "body":
        return (
          <VariantGrid
            title="Body"
            options={BODY_OPTIONS}
            selected={draft.body}
            onSelect={(body) => setDraft((prev) => ({ ...prev, body }))}
            renderPreview={(body) => (
              <AvatarCharacter
                config={{ ...draft, body }}
                variant="full"
                transparentBg
                className="w-20 h-20"
              />
            )}
          />
        );

      case "eyes":
        return (
          <div className="space-y-6">
            <ColorGrid
              title="Eye color"
              colors={EYE_COLORS}
              value={draft.eye_color}
              onSelect={(eye_color) => setDraft((prev) => ({ ...prev, eye_color }))}
            />
            <VariantGrid
              title="Expression"
              options={EXPRESSION_OPTIONS}
              selected={draft.expression}
              onSelect={(expression) => setDraft((prev) => ({ ...prev, expression }))}
              renderPreview={(expression) => (
                <AvatarCharacter
                  config={{ ...draft, expression }}
                  variant="head"
                  transparentBg
                  className="w-20 h-20"
                />
              )}
            />
          </div>
        );

      case "hair":
        return (
          <div className="space-y-6">
            <ColorGrid
              title="Main hair color"
              colors={HAIR_COLORS}
              value={draft.hair_color}
              onSelect={(hair_color) => setDraft((prev) => ({ ...prev, hair_color }))}
            />
            <VariantGrid
              title="Hairstyle"
              options={HAIRSTYLE_OPTIONS}
              selected={draft.hairstyle}
              onSelect={(hairstyle) => setDraft((prev) => ({ ...prev, hairstyle }))}
              renderPreview={(hairstyle) => (
                <AvatarCharacter
                  config={{ ...draft, hairstyle }}
                  variant="head"
                  transparentBg
                  className="w-20 h-20"
                />
              )}
            />
          </div>
        );

      case "glasses":
        return (
          <div className="space-y-6">
            <ColorGrid
              title="Glasses color"
              colors={GLASSES_COLORS}
              value={draft.glasses_color}
              onSelect={(glasses_color) => setDraft((prev) => ({ ...prev, glasses_color }))}
            />
            <VariantGrid
              title="Glasses"
              options={GLASSES_OPTIONS}
              selected={draft.glasses}
              onSelect={(glasses) => setDraft((prev) => ({ ...prev, glasses }))}
              renderPreview={(glasses) => (
                <AvatarCharacter
                  config={{ ...draft, glasses }}
                  variant="head"
                  transparentBg
                  className="w-20 h-20"
                />
              )}
            />
          </div>
        );

      case "facial_hair":
        return (
          <div className="space-y-6">
            <ColorGrid
              title="Facial hair color"
              colors={FACIAL_HAIR_COLORS}
              value={draft.facial_hair_color}
              onSelect={(facial_hair_color) => setDraft((prev) => ({ ...prev, facial_hair_color }))}
            />
            <VariantGrid
              title="Facial hair"
              options={FACIAL_HAIR_OPTIONS}
              selected={draft.facial_hair}
              onSelect={(facial_hair) => setDraft((prev) => ({ ...prev, facial_hair }))}
              renderPreview={(facial_hair) => (
                <AvatarCharacter
                  config={{ ...draft, facial_hair }}
                  variant="head"
                  transparentBg
                  className="w-20 h-20"
                />
              )}
            />
          </div>
        );

      case "headwear":
        return (
          <div className="space-y-6">
            <ColorGrid
              title="Headwear color"
              colors={HEADWEAR_COLORS}
              value={draft.headwear_color}
              onSelect={(headwear_color) => setDraft((prev) => ({ ...prev, headwear_color }))}
            />
            <VariantGrid
              title="Headwear"
              options={HEADWEAR_OPTIONS}
              selected={draft.headwear}
              onSelect={(headwear) => setDraft((prev) => ({ ...prev, headwear }))}
              renderPreview={(headwear) => (
                <AvatarCharacter
                  config={{ ...draft, headwear }}
                  variant="head"
                  transparentBg
                  className="w-20 h-20"
                />
              )}
            />
          </div>
        );

      case "clothing":
        return (
          <ColorGrid
            title="Clothing color"
            colors={CLOTHING_COLORS}
            value={draft.clothing_color}
            onSelect={(clothing_color) => setDraft((prev) => ({ ...prev, clothing_color }))}
          />
        );

      case "background":
        return (
          <ColorGrid
            title="Background color"
            colors={BACKGROUND_COLORS}
            value={draft.background_color}
            onSelect={(background_color) => setDraft((prev) => ({ ...prev, background_color }))}
          />
        );
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-rows-[14rem_24rem] overflow-hidden rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] sm:grid-rows-[17rem_24rem] lg:h-[30rem] lg:grid-cols-2 lg:grid-rows-1">
        {/* Left Live Character Preview Canvas */}
        <div
          role="region"
          aria-label="Live avatar preview"
          className="relative flex min-h-0 items-end justify-center overflow-hidden pt-8 motion-safe:transition-colors"
          style={{ backgroundColor: draft.background_color }}
        >
          <span className="absolute top-3 left-3 rounded-lg bg-[rgb(var(--color-snow))] px-2.5 py-1 text-xs font-black">
            Live preview
          </span>
          <AvatarCharacter
            config={draft}
            variant="full"
            transparentBg
            className="h-auto max-h-full w-full max-w-64 lg:max-w-80"
          />
        </div>

        {/* Right Tabbed Customization Panel */}
        <fieldset
          disabled={isSaving}
          className="flex min-h-0 min-w-0 flex-col border-t-2 border-[rgb(var(--color-swan))] lg:border-t-0 lg:border-l-2"
        >
          <div
            role="tablist"
            aria-label="Avatar customization categories"
            className="grid shrink-0 grid-cols-3 gap-1 border-b-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-2 lg:grid-cols-9"
            onKeyDown={(event) => {
              const index = TABS.findIndex((tab) => tab.id === activeTab);
              let nextIndex: number;
              switch (event.key) {
                case "ArrowRight":
                  nextIndex = (index + 1) % TABS.length;
                  break;
                case "ArrowLeft":
                  nextIndex = (index + TABS.length - 1) % TABS.length;
                  break;
                case "Home":
                  nextIndex = 0;
                  break;
                case "End":
                  nextIndex = TABS.length - 1;
                  break;
                default:
                  return;
              }
              event.preventDefault();
              setActiveTab(TABS[nextIndex].id);
              event.currentTarget
                .querySelectorAll<HTMLButtonElement>('[role="tab"]')
                [nextIndex]?.focus();
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`${studioId}-${tab.id}`}
                  aria-controls={`${studioId}-panel`}
                  tabIndex={active ? 0 : -1}
                  aria-selected={active}
                  aria-label={tab.label}
                  title={tab.label}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-center text-xs leading-tight font-bold transition-colors ${
                    active
                      ? "bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-black-text))]"
                      : "text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-snow))]"
                  }`}
                >
                  <TabIcon id={tab.id} active={active} />
                  <span className="lg:sr-only">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            key={activeTab}
            id={`${studioId}-panel`}
            role="tabpanel"
            aria-labelledby={`${studioId}-${activeTab}`}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 [scrollbar-gutter:stable] sm:p-5"
          >
            {renderTabPanel()}
          </div>
        </fieldset>
      </div>

      {/* Footer Done CTA */}
      <div className="flex flex-wrap justify-between gap-3">
        <DuoButton
          type="button"
          variant="outline"
          disabled={!canReset || isSaving}
          onClick={() => setDraft(initialConfig)}
          className="px-4"
        >
          Reset changes
        </DuoButton>
        <DuoButton
          type="button"
          variant="green"
          disabled={!hasChanges || isSaving}
          onClick={() => onSave(draft)}
          className="px-8 min-w-[120px]"
        >
          {isSaving ? "Saving…" : "Save avatar"}
        </DuoButton>
      </div>
    </div>
  );
}
