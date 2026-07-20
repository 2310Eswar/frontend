import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/client";
import { couponsApi } from "@/lib/api/endpoints";

export const Route = createFileRoute("/admin/coupons/new")({
  component: NewCoupon,
});

function NewCoupon() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    code: "",
    discountPercentage: 10,
    maxDiscountAmount: 500,
    validFrom: new Date().toISOString().slice(0, 16),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await couponsApi.add({
        ...form,
        validFrom: new Date(form.validFrom).toISOString(),
        validUntil: new Date(form.validUntil).toISOString(),
      });
      toast.success("Coupon created successfully");
      navigate({ to: "/admin/coupons" });
    } catch (err: any) {
      toast.error(apiErrorMessage(err, "Failed to create coupon"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate({ to: "/admin/coupons" })}>
          Back
        </Button>
        <h1 className="text-xl font-bold">Add New Coupon</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 border rounded-sm p-4 bg-card">
        <div>
          <label className="block text-sm font-medium mb-1">Coupon Code</label>
          <input
            required
            className="w-full border rounded-sm px-3 py-2 uppercase bg-background"
            placeholder="e.g. SUMMER50"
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
            {isSubmitting ? "Creating..." : "Create Coupon"}
          </Button>
        </div>
      </form>
    </div>
  );
}
