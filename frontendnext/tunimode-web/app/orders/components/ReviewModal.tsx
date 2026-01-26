import { type FormEvent } from "react";
import { Order } from "@/src/models/Order";

type ReviewModalProps = {
  order: Order | null;
  isSellerView: boolean;
  reviewRating: number;
  reviewComment: string;
  reviewError: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRatingChange: (value: number) => void;
  onCommentChange: (value: string) => void;
};

const getReviewActionLabel = (isSellerView: boolean) =>
  isSellerView ? "Évaluer le client" : "Évaluer le vendeur";

export const ReviewModal = ({
  order,
  isSellerView,
  reviewRating,
  reviewComment,
  reviewError,
  isSubmitting,
  onClose,
  onSubmit,
  onRatingChange,
  onCommentChange,
}: ReviewModalProps) => {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">
              {getReviewActionLabel(isSellerView)}
            </h2>
            <p className="text-sm text-neutral-500">
              Commande #{order.orderReference ?? order.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <select
            value={reviewRating}
            onChange={(event) => onRatingChange(Number(event.target.value))}
            className="w-full rounded-lg border px-3 py-2"
          >
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {rating}
              </option>
            ))}
          </select>

          <textarea
            value={reviewComment}
            onChange={(event) => onCommentChange(event.target.value)}
            rows={4}
            className="w-full rounded-lg border px-3 py-2"
            placeholder="Votre avis"
            required
          />

          {reviewError && <p className="text-sm text-red-600">{reviewError}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-4 py-2"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
            >
              {isSubmitting ? "Envoi..." : "Envoyer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
