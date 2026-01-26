import { type FormEvent } from "react";

type ReviewFormProps = {
  reviewRating: number;
  reviewComment: string;
  isSubmitting: boolean;
  onRatingChange: (value: number) => void;
  onCommentChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export const ReviewForm = ({
  reviewRating,
  reviewComment,
  isSubmitting,
  onRatingChange,
  onCommentChange,
  onCancel,
  onSubmit,
}: ReviewFormProps) => (
  <form onSubmit={onSubmit} className="space-y-3">
    <select
      value={reviewRating}
      onChange={(event) => onRatingChange(Number(event.target.value))}
      className="w-full rounded-lg border px-3 py-2"
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <option key={value} value={value}>
          {value}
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

    <div className="flex justify-end gap-2">
      <button type="button" onClick={onCancel} className="rounded-lg border px-4 py-2">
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
);
