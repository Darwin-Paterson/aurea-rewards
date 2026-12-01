import { Check, MapPin } from "lucide-react";
import { useState } from "react";
import { Stars } from "@/components/aurea/stars";
import { Badge, Button } from "@/components/aurea/ui";
import type { TodayHotel } from "@/lib/aurea/types";

export function HotelCard({
  hotel,
  locked,
  busy,
  onSubmit,
}: {
  hotel: TodayHotel;
  locked: boolean;
  busy: boolean;
  onSubmit: (stars: number, comment: string) => void;
}) {
  const [stars, setStars] = useState(hotel.stars ?? 0);
  const [comment, setComment] = useState(hotel.comment ?? "");
  const rated = hotel.stars != null;
  return (
    <article className="flex flex-col rounded-3xl border border-line bg-surface p-4">
      <img
        src={hotel.imageUrl}
        alt=""
        className="aspect-[16/10] w-full rounded-lg object-cover"
      />
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-ink">{hotel.name}</h2>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-4" aria-hidden="true" />
            {hotel.city}, {hotel.country}
          </p>
        </div>
        {rated ? (
          <Badge tone="ok">
            <Check className="size-3.5" aria-hidden="true" />
            Noté
          </Badge>
        ) : null}
      </div>
      <p className="mt-3 text-sm text-muted">{hotel.description}</p>
      <div className="mt-4">
        <Stars value={rated ? hotel.stars ?? 0 : stars} readOnly={rated} onChange={setStars} />
      </div>
      {rated ? (
        hotel.comment ? <p className="mt-3 text-sm text-ink">{hotel.comment}</p> : null
      ) : (
        <form
          className="mt-3 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (stars < 1) return;
            onSubmit(stars, comment);
          }}
        >
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-muted">Commentaire</span>
            <textarea
              value={comment}
              maxLength={400}
              rows={3}
              disabled={locked}
              onChange={(event) => setComment(event.target.value)}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none"
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs tabular-nums text-subtle">{comment.length}/400</span>
            <Button type="submit" disabled={locked || busy || stars < 1}>
              {busy ? "Envoi…" : "Valider ma note"}
            </Button>
          </div>
        </form>
      )}
    </article>
  );
}
