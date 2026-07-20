import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/client";
import { couponsApi } from "@/lib/api/endpoints";

export const Route = createFileRoute("/admin/coupons/$id/edit")({
  component: EditCoupon,
});

function EditCoupon() {
  const navigate = useNavigate();
  const { id } = Route.useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState({
    code: "",
    discountPercentage: 0,
    maxDiscountAmount: 0,
    validFrom: "",
    validUntil: "",
  });

  useEffect(() => {
    let active = true;
    couponsApi.list().then(res => {
      if (!active) return;
      const coupon = res.find(c => c.id === Number(id));
      if (coupon) {
        setForm({
          code: coupon.code,
          discountPercentage: coupon.discountPercentage,
          maxDiscountAmount: coupon.maxDiscountAmount || 0,
          validFrom: new Date(coupon.validFrom).toISOString().slice(0, 16),
          validUntil: new Date(coupon.validUntil).toISOString().slice(0, 16),
        });
      } else {
        toast.error("Coupon not found");
        navigate({ to: "/admin/coupons" });
      }
      setIsLoading(false);
    }).catch(err => {
      if (!active) return;
      toast.error(apiErrorMessage(err, "Failed to load coupon"));
      setIsLoading(false);
    });
    return () => { active = false; };
  }, [id, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await couponsApi.update(Number(id), {
        ...form,
        validFrom: new Date(form.validFrom).toISOString(),
        validUntil: new Date(form.validUntil).toISOString(),
      });
      toast.success("Coupon updated successfully");
      navigate({ to: "/admin/coupons" });
    } catch (err: any) {
      toast.error(apiErrorMessage(err, "Failed to update coupon"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <div className="p-4">Loading coupon...</div>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate({ to: "/admin/coupons" })}>
          Back
        </Button>
        <h1 className="text-xl font-bold">Edit Coupon</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 border rounded-sm p-4 bg-card">
        <div>
          <label className="block text-sm font-medium mb-1">Coupon Code</label>
          <input
            required
            className="w-full border rounded-sm px-3 py-2 uppercase bg-background"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Discount %</label>
            <input
              required
              type="number"
              min="1"
              max="100"
              className="w-full border rounded-sm px-3 py-2 bg-background"
              value={form.discountPercentage}
              onChange={(e) => setForm({ ...form, discountPercentage: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Max Discount Amount</label>
            <input
              required
              type="number"
              min="0"
              className="w-full border rounded-sm px-3 py-2 bg-background"
              value={form.maxDiscountAmount}
              onChange={(e) => setForm({ ...form, maxDiscountAmount: Number(e.target.value) })}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Valid From</label>
            <input
              required
              type="datetime-local"
              className="w-full border rounded-sm px-3 py-2 bg-background"
              value={form.validFrom}
              onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Valid Until</label>
            <input
              required
              type="datetime-local"
              className="w-full border rounded-sm px-3 py-2 bg-background"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
