import React, { useState } from "react";
import {
  useListServices,
  useCreateService,
  useUpdateService,
  useDeleteService,
  getListServicesQueryKey,
} from "@workspace/api-client-react";
import type { Service } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Scissors, ToggleLeft, ToggleRight, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ServiceForm = {
  name: string;
  description: string;
  durationMinutes: number;
  price: string;
  isActive: boolean;
};

type FormErrors = Partial<Record<keyof ServiceForm, string>>;

const EMPTY_FORM: ServiceForm = { name: "", description: "", durationMinutes: 60, price: "", isActive: true };

function validateForm(form: ServiceForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.name.trim()) errors.name = "Service name is required";
  else if (form.name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  if (form.durationMinutes < 5) errors.durationMinutes = "Duration must be at least 5 minutes";
  if (form.durationMinutes > 480) errors.durationMinutes = "Duration cannot exceed 8 hours (480 min)";
  const priceNum = parseFloat(form.price);
  if (!form.price) errors.price = "Price is required";
  else if (isNaN(priceNum) || priceNum < 0) errors.price = "Enter a valid price (e.g. 45.00)";
  else if (priceNum > 99999) errors.price = "Price seems too high";
  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-destructive mt-1">{message}</p>;
}

function ServiceModal({
  service,
  onClose,
}: {
  service: Service | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const [form, setForm] = useState<ServiceForm>(
    service
      ? { name: service.name, description: service.description ?? "", durationMinutes: service.durationMinutes, price: service.price, isActive: service.isActive }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState<FormErrors>({});

  function set(field: keyof ServiceForm, value: any) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      if (service) {
        await updateService.mutateAsync({ id: service.id, data: form });
        toast({ title: "Service updated" });
      } else {
        await createService.mutateAsync({ data: form });
        toast({ title: "Service created" });
      }
      qc.invalidateQueries({ queryKey: getListServicesQueryKey() });
      onClose();
    } catch {
      toast({ title: "Error", description: "Failed to save service. Please try again.", variant: "destructive" });
    }
  }

  const isPending = createService.isPending || updateService.isPending;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-5 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">{service ? "Edit service" : "Add service"}</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={e => set("name", e.target.value)}
              className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${errors.name ? "border-destructive" : "border-border"}`}
              placeholder="e.g. Haircut & Style"
              data-testid="service-name-input"
            />
            <FieldError message={errors.name} />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={e => set("description", e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              placeholder="Optional description for customers..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Duration (min) *</label>
              <input
                type="number"
                min="5"
                max="480"
                value={form.durationMinutes}
                onChange={e => set("durationMinutes", parseInt(e.target.value, 10) || 0)}
                className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${errors.durationMinutes ? "border-destructive" : "border-border"}`}
                data-testid="service-duration-input"
              />
              <FieldError message={errors.durationMinutes} />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Price (£) *</label>
              <input
                type="text"
                inputMode="decimal"
                value={form.price}
                onChange={e => set("price", e.target.value)}
                className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${errors.price ? "border-destructive" : "border-border"}`}
                placeholder="45.00"
                data-testid="service-price-input"
              />
              <FieldError message={errors.price} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => set("isActive", !form.isActive)} className="text-primary">
              {form.isActive ? <ToggleRight className="h-7 w-7" /> : <ToggleLeft className="h-7 w-7 text-muted-foreground" />}
            </button>
            <label className="text-sm font-medium text-foreground cursor-pointer" onClick={() => set("isActive", !form.isActive)}>
              Active (visible to customers)
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 border border-border text-foreground rounded-lg py-2.5 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
              data-testid="save-service-btn"
            >
              {isPending ? "Saving…" : service ? "Save changes" : "Add service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DashboardServices() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data: services, isLoading } = useListServices();
  const deleteService = useDeleteService();
  const [editing, setEditing] = useState<Service | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteService.mutateAsync({ id: deleteTarget.id });
      qc.invalidateQueries({ queryKey: getListServicesQueryKey() });
      toast({ title: "Service deleted" });
    } catch {
      toast({ title: "Error", description: "Failed to delete service. Please try again.", variant: "destructive" });
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Services</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage the services you offer to customers.</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
          data-testid="add-service-btn"
        >
          <Plus className="h-4 w-4" />
          Add service
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-24 bg-white border border-border rounded-xl animate-pulse" />)}</div>
      ) : (services ?? []).length === 0 ? (
        <div className="bg-white border border-border rounded-xl py-16 text-center">
          <Scissors className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <h3 className="font-semibold text-foreground mb-1">No services yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Add your first service so customers can start booking.</p>
          <button onClick={() => setEditing("new")} className="bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">
            Add service
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm divide-y divide-border">
          {(services ?? []).map((service) => (
            <div key={service.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-foreground">{service.name}</p>
                  {!service.isActive && (
                    <span className="text-xs bg-gray-100 text-muted-foreground px-2 py-0.5 rounded-full font-medium">Inactive</span>
                  )}
                </div>
                {service.description && <p className="text-sm text-muted-foreground mt-0.5 truncate">{service.description}</p>}
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground">{service.durationMinutes} min</span>
                  <span className="text-xs font-semibold text-primary">£{parseFloat(service.price).toFixed(2)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setEditing(service)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  data-testid={`edit-service-${service.id}`}
                  aria-label={`Edit ${service.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteTarget(service)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  data-testid={`delete-service-${service.id}`}
                  aria-label={`Delete ${service.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing !== null && (
        <ServiceModal service={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete service?
            </AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-semibold text-foreground">{deleteTarget?.name}</span> will be permanently deleted. Existing bookings for this service will not be affected, but customers will no longer be able to book it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting…" : "Delete service"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
