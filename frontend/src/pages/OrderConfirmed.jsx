import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export default function OrderConfirmed() {
  const { id } = useParams();
  return (
    <div className="px-6 lg:px-24 py-24 text-center max-w-3xl mx-auto" data-testid="order-confirmed-page">
      <CheckCircle2 strokeWidth={1.25} className="w-16 h-16 mx-auto text-[#93CEBF]" />
      <h1 className="font-display text-5xl font-light mt-6">Thank you</h1>
      <p className="mt-4 text-[#555]">Your order <span className="text-[#111] font-medium">#{id?.slice(0, 8)}</span> has been received. We'll send a confirmation to your inbox shortly.</p>
      <div className="mt-10 flex gap-4 justify-center flex-wrap">
        <Link to="/account" className="btn-primary" data-testid="view-orders-link">View Orders</Link>
        <Link to="/shop" className="btn-outline" data-testid="continue-shopping-link">Continue Shopping</Link>
      </div>
    </div>
  );
}
