import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminHotels, adminImportHotels, adminRemoveHotel, adminSaveHotel } from "@/lib/aurea/api";
import { explain } from "@/lib/aurea/format";
import { Button, Field, TextArea } from "@/components/aurea/ui";
import type { Hotel } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/hotels")({ component: HotelsAdmin });

const empty = { name: "", city: "", country: "", description: "", imageUrl: "", active: true };

function HotelsAdmin() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [csv, setCsv] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    adminHotels()
      .then((rows) => {
        setHotels(rows);
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  function set<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="space-y-6">
      {error ? <p className="text-danger">{error}</p> : null}
      <form
        className="grid gap-3 rounded-3xl border border-line bg-surface p-4 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          adminSaveHotel({
            data: {
              ...(editId ? { id: editId } : {}),
              name: form.name,
              city: form.city,
              country: form.country,
              description: form.description,
              imageUrl: form.imageUrl,
              active: form.active,
            },
          })
            .then(() => {
              setForm(empty);
              setEditId(null);
              load();
              toast.success(editId ? "Hôtel mis à jour" : "Hôtel ajouté");
            })
            .catch((caught) => toast.error(explain(caught)));
        }}
      >
        <h2 className="font-display text-2xl md:col-span-2">{editId ? "Modifier l'hôtel" : "Ajouter un hôtel"}</h2>
        <Field label="Nom" value={form.name} onChange={(event) => set("name", event.target.value)} required />
        <Field label="Ville" value={form.city} onChange={(event) => set("city", event.target.value)} required />
        <Field label="Pays" value={form.country} onChange={(event) => set("country", event.target.value)} required />
        <Field label="Image" value={form.imageUrl} onChange={(event) => set("imageUrl", event.target.value)} required />
        <div className="md:col-span-2">
          <TextArea label="Description" value={form.description} onChange={(event) => set("description", event.target.value)} required />
        </div>
        <label className="flex h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={(event) => set("active", event.target.checked)} />
          Visible
        </label>
        <div className="flex gap-2 md:justify-end">
          {editId ? (
            <Button type="button" variant="ghost" onClick={() => { setEditId(null); setForm(empty); }}>
              Annuler
            </Button>
          ) : null}
          <Button type="submit">{editId ? "Enregistrer" : "Ajouter"}</Button>
        </div>
      </form>

      <form
        className="space-y-3 rounded-3xl border border-line bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          adminImportHotels({ data: { csv } })
            .then((result) => {
              setCsv("");
              load();
              toast.success(`${result.count} hôtels importés`);
            })
            .catch((caught) => toast.error(explain(caught)));
        }}
      >
        <h2 className="font-display text-2xl">Import CSV</h2>
        <TextArea
          label="Nom;Ville;Pays;Description;Image"
          value={csv}
          onChange={(event) => setCsv(event.target.value)}
          placeholder="Maison Nord;Dakar;Sénégal;Une maison calme face à l'océan, avec un patio.;https://"
        />
        <Button type="submit" variant="secondary">Importer</Button>
      </form>

      <ul className="space-y-3">
        {hotels.map((hotel) => (
          <li key={hotel.id} className="flex gap-3 rounded-3xl border border-line bg-surface p-4">
            <img src={hotel.imageUrl} alt="" className="size-20 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl">{hotel.name}</p>
              <p className="text-sm text-muted">
                {hotel.city}, {hotel.country}
                {hotel.active ? "" : " · masqué"}
              </p>
              <div className="mt-2 flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditId(hotel.id);
                    setForm({
                      name: hotel.name,
                      city: hotel.city,
                      country: hotel.country,
                      description: hotel.description,
                      imageUrl: hotel.imageUrl,
                      active: hotel.active,
                    });
                  }}
                >
                  Modifier
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    adminRemoveHotel({ data: { id: hotel.id } })
                      .then((result) => {
                        load();
                        toast.success(result.deactivated ? "Hôtel masqué (des avis existent)" : "Hôtel retiré");
                      })
                      .catch((caught) => toast.error(explain(caught)));
                  }}
                >
                  Retirer
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
