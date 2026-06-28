import Link from 'next/link';
import { Leaf, Instagram, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-surface border-t border-green-100">
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Leaf className="w-8 h-8 text-accent-green" aria-hidden="true" />
              <span className="font-poppins font-bold text-xl text-text">Verdant Table</span>
            </Link>
            <p className="text-muted text-base leading-relaxed mb-6 max-w-xs">
              Fresh. Simple. Delicious. Healthy bowls, smoothies, and sandwiches made with locally sourced ingredients.
            </p>
            <div className="flex gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-white text-muted hover:text-accent-green hover:bg-green-50 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://wa.me"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-white text-muted hover:text-accent-green hover:bg-green-50 transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-poppins font-semibold text-lg text-text mb-4">Quick Links</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/menu" className="text-muted hover:text-accent-green transition-colors">Our Menu</Link>
              <Link href="/track-order" className="text-muted hover:text-accent-green transition-colors">Track Order</Link>
              <Link href="/admin" className="text-muted hover:text-accent-green transition-colors">Admin Portal</Link>
            </nav>
          </div>

          <div>
            <h3 className="font-poppins font-semibold text-lg text-text mb-4">Contact Us</h3>
            <address className="text-muted not-italic text-base leading-relaxed space-y-2">
              <p>Banjara Hills, Hyderabad</p>
              <p>Telangana 500034, India</p>
              <p>WhatsApp: +91 98765 43210</p>
              <p>Email: hello@verdanttable.com</p>
            </address>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-green-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted text-sm">
            © 2024 Verdant Table. Hyderabad.
          </p>
          <p className="text-muted text-sm">
            Made with care for fresh food lovers
          </p>
        </div>
      </div>
    </footer>
  );
}