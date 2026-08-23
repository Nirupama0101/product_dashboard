import { useEffect, useState, type FormEvent, type ChangeEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { addProduct, fetchCategories, ApiError } from '@/services/productService';
import { useProductStore } from '@/store/useProductStore';
import { titleCase } from '@/utils/format';

interface FormState {
  title: string;
  description: string;
  category: string;
  price: string;
  stock: string;
  brand: string;
  thumbnail: string;
}

const emptyForm: FormState = {
  title: '',
  description: '',
  category: '',
  price: '',
  stock: '',
  brand: '',
  thumbnail: '',
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!form.title.trim()) errors.title = 'Product name is required.';
  else if (form.title.trim().length < 3) errors.title = 'Product name must be at least 3 characters.';

  if (!form.description.trim()) errors.description = 'A short description is required.';

  if (!form.category.trim()) errors.category = 'Category is required.';

  if (!form.price.trim()) errors.price = 'Price is required.';
  else if (Number.isNaN(Number(form.price)) || Number(form.price) <= 0) errors.price = 'Enter a price greater than 0.';

  if (!form.stock.trim()) errors.stock = 'Stock quantity is required.';
  else if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0)
    errors.stock = 'Enter a whole number of 0 or more.';

  if (!form.brand.trim()) errors.brand = 'Brand is required.';

  if (form.thumbnail.trim()) {
    try {
      new URL(form.thumbnail.trim());
    } catch {
      errors.thumbnail = 'Enter a valid image URL, or leave blank.';
    }
  }

  return errors;
}

export function AddProductPage() {
  const navigate = useNavigate();
  const addLocalProduct = useProductStore((s) => s.addLocalProduct);
  const pushToast = useProductStore((s) => s.pushToast);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const update = (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const markTouched = (field: keyof FormState) => () => setTouched((t) => ({ ...t, [field]: true }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validate(form);
    setErrors(validation);
    setTouched({
      title: true,
      description: true,
      category: true,
      price: true,
      stock: true,
      brand: true,
      thumbnail: true,
    });

    if (Object.keys(validation).length > 0) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const fallbackImage = `https://placehold.co/600x600/EEF0FF/4C5FFF?text=${encodeURIComponent(form.title.slice(0, 2).toUpperCase())}`;

    try {
      const created = await addProduct({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim().toLowerCase(),
        price: Number(form.price),
        stock: Number(form.stock),
        brand: form.brand.trim(),
        thumbnail: form.thumbnail.trim() || fallbackImage,
      });

      // DummyJSON's add endpoint doesn't persist, so it echoes the payload
      // without extra display fields — fill in sensible local defaults.
      addLocalProduct({
        ...created,
        id: created.id ?? Date.now(),
        thumbnail: form.thumbnail.trim() || fallbackImage,
        images: created.images?.length ? created.images : [form.thumbnail.trim() || fallbackImage],
        rating: created.rating ?? 0,
        discountPercentage: created.discountPercentage ?? 0,
        sku: created.sku ?? '—',
        tags: created.tags ?? [],
      });

      pushToast(`"${form.title.trim()}" was added to the catalog.`, 'success');
      navigate('/');
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Could not add the product. Please try again.');
      pushToast('Something went wrong while adding the product.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(emptyForm);
    setErrors({});
    setTouched({});
    setSubmitError(null);
  };

  const fieldError = (field: keyof FormState) => (touched[field] ? errors[field] : undefined);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">Add product</h1>
      <p className="mt-1 text-sm text-ink-500">
        Fill in the details below. New products appear at the top of your catalog immediately.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-xl2 border border-ink-100 bg-white p-6 shadow-panel">
        <Field label="Product name" htmlFor="title" error={fieldError('title')} required>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={update('title')}
            onBlur={markTouched('title')}
            aria-invalid={Boolean(fieldError('title'))}
            aria-describedby={fieldError('title') ? 'title-error' : undefined}
            className={inputClass(Boolean(fieldError('title')))}
            placeholder="e.g. Wireless Mechanical Keyboard"
          />
        </Field>

        <Field label="Description" htmlFor="description" error={fieldError('description')} required>
          <textarea
            id="description"
            value={form.description}
            onChange={update('description')}
            onBlur={markTouched('description')}
            aria-invalid={Boolean(fieldError('description'))}
            aria-describedby={fieldError('description') ? 'description-error' : undefined}
            rows={3}
            className={inputClass(Boolean(fieldError('description')))}
            placeholder="Short summary of the product"
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="category" error={fieldError('category')} required>
            <input
              id="category"
              type="text"
              list="category-options"
              value={form.category}
              onChange={update('category')}
              onBlur={markTouched('category')}
              aria-invalid={Boolean(fieldError('category'))}
              aria-describedby={fieldError('category') ? 'category-error' : undefined}
              className={inputClass(Boolean(fieldError('category')))}
              placeholder="e.g. smartphones"
            />
            <datalist id="category-options">
              {categories.map((c) => (
                <option key={c} value={c}>
                  {titleCase(c)}
                </option>
              ))}
            </datalist>
          </Field>

          <Field label="Brand" htmlFor="brand" error={fieldError('brand')} required>
            <input
              id="brand"
              type="text"
              value={form.brand}
              onChange={update('brand')}
              onBlur={markTouched('brand')}
              aria-invalid={Boolean(fieldError('brand'))}
              aria-describedby={fieldError('brand') ? 'brand-error' : undefined}
              className={inputClass(Boolean(fieldError('brand')))}
              placeholder="e.g. Acme Co."
            />
          </Field>

          <Field label="Price (USD)" htmlFor="price" error={fieldError('price')} required>
            <input
              id="price"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              value={form.price}
              onChange={update('price')}
              onBlur={markTouched('price')}
              aria-invalid={Boolean(fieldError('price'))}
              aria-describedby={fieldError('price') ? 'price-error' : undefined}
              className={inputClass(Boolean(fieldError('price')))}
              placeholder="49.99"
            />
          </Field>

          <Field label="Stock quantity" htmlFor="stock" error={fieldError('stock')} required>
            <input
              id="stock"
              type="number"
              inputMode="numeric"
              min={0}
              step="1"
              value={form.stock}
              onChange={update('stock')}
              onBlur={markTouched('stock')}
              aria-invalid={Boolean(fieldError('stock'))}
              aria-describedby={fieldError('stock') ? 'stock-error' : undefined}
              className={inputClass(Boolean(fieldError('stock')))}
              placeholder="25"
            />
          </Field>
        </div>

        <Field label="Image URL" htmlFor="thumbnail" error={fieldError('thumbnail')} hint="Optional — a placeholder is used if left blank.">
          <input
            id="thumbnail"
            type="url"
            value={form.thumbnail}
            onChange={update('thumbnail')}
            onBlur={markTouched('thumbnail')}
            aria-invalid={Boolean(fieldError('thumbnail'))}
            aria-describedby={fieldError('thumbnail') ? 'thumbnail-error' : undefined}
            className={inputClass(Boolean(fieldError('thumbnail')))}
            placeholder="https://example.com/image.jpg"
          />
        </Field>

        {submitError && (
          <p role="alert" className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">
            {submitError}
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-signal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-signal-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
            )}
            {isSubmitting ? 'Adding…' : 'Add product'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={isSubmitting}
            className="rounded-lg border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:border-ink-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded-lg border bg-ink-50 px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:bg-white focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-bad focus:border-bad focus:ring-bad/20'
      : 'border-ink-200 focus:border-signal focus:ring-signal/30'
  }`;
}

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

function Field({ label, htmlFor, error, hint, required, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink-800">
        {label} {required && <span className="text-bad">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-xs font-medium text-bad">
          {error}
        </p>
      )}
    </div>
  );
}

export default AddProductPage;
