"use client";

import { Button } from "@/components/ui";
import type { ButtonAsButton } from "@/components/ui/button";
import type { InvitationTemplateId } from "@/features/invitations/templates";

import { useOpenSample, type SampleMode } from "./sample-dialog";

type OpenSampleButtonProps = Omit<ButtonAsButton, "href" | "onClick"> & {
  mode?: SampleMode;
  template?: InvitationTemplateId;
};

/**
 * A Button that opens the sample dialog.
 * <OpenSampleButton mode="plan">Plan an event</OpenSampleButton>
 */
export function OpenSampleButton({ mode, template, ...props }: OpenSampleButtonProps) {
  const open = useOpenSample();
  return <Button {...props} onClick={() => open({ mode, template })} />;
}
