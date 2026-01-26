import { Review } from "@/src/models/Review";
import { ReviewItem } from "./ReviewItem";

type ReviewListProps = {
  reviews: Review[];
};

export const ReviewList = ({ reviews }: ReviewListProps) => {
  if (reviews.length === 0) {
    return <p className="text-sm text-gray-600">Aucun avis pour le moment.</p>;
  }

  return (
    <>
      {reviews.map((review) => (
        <ReviewItem key={review.id} review={review} />
      ))}
    </>
  );
};
