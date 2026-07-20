import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-12 bg-card border-t border-border">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-6 py-10 text-foreground/80 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary">About</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/about" className="hover:text-primary transition-fast">About Us</a></li>
            <li><a href="/careers" className="hover:text-primary transition-fast">Careers</a></li>
            <li><a href="/press" className="hover:text-primary transition-fast">Press</a></li>
            <li><a href="/contact" className="hover:text-primary transition-fast">Contact Us</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary">Help</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/payments" className="hover:text-primary transition-fast">Payments</a></li>
            <li><a href="/shipping" className="hover:text-primary transition-fast">Shipping</a></li>
            <li><a href="/returns" className="hover:text-primary transition-fast">Returns</a></li>
            <li><a href="/faq" className="hover:text-primary transition-fast">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-primary transition-fast">All Products</Link></li>
            <li><Link to="/cart" className="hover:text-primary transition-fast">Cart</Link></li>
            <li><Link to="/orders" className="hover:text-primary transition-fast">My Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-primary transition-fast">Wishlist</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary">Contact</h4>
          <address className="not-italic text-sm text-foreground/70">
            ShopKart Internet Pvt Ltd,<br />
            Building #1000, Outer Ring Road,<br />
            Bangalore 560001, India<br />
            <a href="mailto:support@shopkart.com" className="hover:text-primary transition-fast">support@shopkart.com</a>
          </address>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-foreground/50">
        © {new Date().getFullYear()} ShopKart — Built with ❤️ for the ShopKart community
      </div>
    </footer>
  );
}