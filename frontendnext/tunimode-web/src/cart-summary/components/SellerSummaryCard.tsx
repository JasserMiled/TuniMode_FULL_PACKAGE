type SellerSummaryCardProps = {
  sellerName: string;
  children: React.ReactNode;
};

const SellerSummaryCard = ({
  sellerName,
  children,
}: SellerSummaryCardProps) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-4">
    <h2 className="text-lg font-semibold">🏪 {sellerName}</h2>
    {children}
  </div>
);

export default SellerSummaryCard;
