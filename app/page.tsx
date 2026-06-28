import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { OrderTypeToggle } from '@/components/OrderTypeToggle';
import { StickyCartBar } from '@/components/StickyCartBar';
import { Providers } from '@/components/Providers';
import { Leaf, Sparkles, Truck, Heart, Shield, Leaf as LeafIcon } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <Providers>
      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1">
          <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-green-50 via-white to-lime-50 overflow-hidden">
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent-green/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-lime/10 rounded-full blur-3xl" />
              <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-[800px] opacity-20" viewBox="0 0 400 400" aria-hidden="true">
                <defs>
                  <pattern id="leaves" patternUnits="userSpaceOnUse" width="100" height="100">
                    <path d="M50,10 C30,30 20,60 50,90 C80,60 70,30 50,10" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
                  </pattern>
                </defs>
                <rect width="400" height="400" fill="url(#leaves)" />
              </svg>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
              <div className="text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 bg-green-100 text-accent-green px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <Leaf className="w-4 h-4" aria-hidden="true" />
                  <span>Fresh • Healthy • Delicious</span>
                </div>

                <h1 className="font-poppins font-bold text-4xl md:text-5xl lg:text-6xl text-text leading-tight mb-6">
                  Verdant Table
                </h1>
                <p className="text-xl md:text-2xl text-muted mb-10 max-w-2xl mx-auto">
                  Fresh. Simple. Delicious.
                </p>

                <OrderTypeToggle />

                <p className="mt-8 text-muted text-sm">
                  Dining with us? Scan the QR code on your table to order.
                </p>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="font-poppins font-bold text-3xl md:text-4xl text-text mb-4">
                  Why Choose Verdant Table?
                </h2>
                <p className="text-muted text-lg max-w-2xl mx-auto">
                  We believe healthy food should be delicious, accessible, and made with care.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FeatureCard
                  icon={<LeafIcon className="w-8 h-8" />}
                  title="Locally Sourced"
                  description="We partner with local farms and suppliers to bring you the freshest ingredients, harvested at peak ripeness."
                />
                <FeatureCard
                  icon={<Sparkles className="w-8 h-8" />}
                  title="Made Fresh Daily"
                  description="Every bowl, smoothie, and sandwich is prepared fresh each morning — no pre-packaged or frozen meals."
                />
                <FeatureCard
                  icon={<Heart className="w-8 h-8" />}
                  title="Healthy & Delicious"
                  description="Nutritious doesn't mean boring. Our menu proves that wholesome food can be incredibly flavorful."
                />
              </div>
            </div>
          </section>

          <section className="py-16 md:py-24 bg-surface">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <h2 className="font-poppins font-bold text-3xl md:text-4xl text-text mb-4">
                Ready to Order?
              </h2>
              <p className="text-muted mb-8 max-w-2xl mx-auto">
                Choose your experience — quick takeaway, convenient delivery, or seamless dine-in with QR ordering at your table.
              </p>
              <div className="flex justify-center">
                <Link href="/menu" className="btn-primary px-8 py-3.5">
                  Order Now
                </Link>
              </div>
            </div>
          </section>
        </main>

        <Footer />
        <StickyCartBar />
      </div>
    </Providers>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="card p-6 text-center hover:shadow-xl transition-shadow duration-300">
      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-green-100 flex items-center justify-center text-accent-green">
        {icon}
      </div>
      <h3 className="font-poppins font-semibold text-xl text-text mb-2">{title}</h3>
      <p className="text-muted">{description}</p>
    </div>
  );
}