type OfferStatusBadgeProps = {
  statusLabel: string;
  statusClassName: string;
};

const OfferStatusBadge = ({
  statusLabel,
  statusClassName,
}: OfferStatusBadgeProps) => (
  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClassName}`}>
    {statusLabel}
  </span>
);

export default OfferStatusBadge;
