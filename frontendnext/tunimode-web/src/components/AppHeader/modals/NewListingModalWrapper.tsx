"use client";

import { memo } from "react";

import NewListingModal from "@/src/components/listings/new/NewListingModal";

type NewListingModalWrapperProps = {
  open: boolean;
  onClose: () => void;
};

function NewListingModalWrapper({
  open,
  onClose,
}: NewListingModalWrapperProps) {
  return <NewListingModal open={open} onClose={onClose} />;
}

export default memo(NewListingModalWrapper);
