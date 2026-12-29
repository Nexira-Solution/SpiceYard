import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#2B1B15]">Add New Spice Product</h1>
        <p className="text-sm text-[#806B5E]">
          Create and manage spice products, pack sizes, pricing, stock and product information.
        </p>
      </div>
      <ProductForm />
    </div>
  );
}
