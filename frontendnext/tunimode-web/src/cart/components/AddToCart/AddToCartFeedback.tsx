"use client";

import { FeedbackState } from "./hooks/useAddToCartState";

type AddToCartFeedbackProps = {
  feedback: FeedbackState;
  isSameSeller: boolean;
  showMissingVariant: boolean;
};

export const AddToCartFeedback = ({
  feedback,
  isSameSeller,
  showMissingVariant,
}: AddToCartFeedbackProps) => {
  if (!isSameSeller && !showMissingVariant && !feedback) return null;

  return (
    <div className="space-y-2">
      {isSameSeller && (
        <p className="text-xs text-gray-500">
          Vous ne pouvez pas ajouter vos propres articles.
        </p>
      )}
      {showMissingVariant && (
        <p className="text-xs text-red-600">
          Variante introuvable pour cet article.
        </p>
      )}
      {feedback && (
        <p
          className={`text-sm ${
            feedback.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
};
