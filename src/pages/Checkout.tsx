import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, MessageCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useCartStore } from "@/store/useCartStore";
import { useAuth } from "@/hooks/useAuth";
import { NO_REFUND_POLICY_TEXT, getWhatsAppEnrollmentUrl } from "@/data/constants";

export default function Checkout() {
  const navigate = useNavigate();
  const { cartCourse } = useCartStore();
  const { user } = useAuth();
  const [acceptedNoRefund, setAcceptedNoRefund] = useState(false);

  if (!cartCourse) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto flex items-center mb-8">
          <Link
            to="/cart"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Volver al carrito
          </Link>
        </div>

        <div className="flex flex-col-reverse lg:flex-row gap-8 max-w-4xl mx-auto">
          {/* Inscripción coordinada por WhatsApp (pago simulado desactivado) */}
          <div className="flex-1">
            <div className="bg-card rounded-xl border border-border p-6 md:p-8 space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Inscripción por WhatsApp</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Para completar tu matrícula en{" "}
                  <span className="font-semibold text-foreground">{cartCourse.title}</span>, coordina tu pago directamente por WhatsApp. Una vez confirmado el pago, el administrador activará tu acceso a la plataforma.
                </p>
              </div>

              <label className="flex items-start gap-2.5 p-4 bg-amber-500/10 rounded-lg border border-amber-500/30 cursor-pointer">
                <Checkbox
                  checked={acceptedNoRefund}
                  onCheckedChange={(v) => setAcceptedNoRefund(Boolean(v))}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">Acepto la política de devoluciones</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {NO_REFUND_POLICY_TEXT}
                  </p>
                </div>
              </label>

              {acceptedNoRefund ? (
                <a
                  href={getWhatsAppEnrollmentUrl(cartCourse.title, user?.email)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button className="w-full gradient-hero text-primary-foreground border-0 py-6 text-lg font-bold">
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Inscríbete por WhatsApp
                  </Button>
                </a>
              ) : (
                <Button disabled className="w-full py-6 text-lg font-bold">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Inscríbete por WhatsApp
                </Button>
              )}
            </div>
          </div>

          {/* Resumen Sidebar */}
          <aside className="lg:w-[350px]">
            <div className="bg-muted/30 rounded-xl border border-border p-6 sticky top-24">
              <h3 className="font-bold text-lg mb-4 text-center">Resumen del Pedido</h3>

              <div className="flex gap-4 mb-6 pb-6 border-b border-border">
                <div className="w-16 h-12 rounded-md bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">
                    {cartCourse.category === "marketing" ? "📊" : "🤖"}
                  </span>
                </div>
                <div>
                  <h4 className="font-semibold text-sm line-clamp-2">{cartCourse.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {cartCourse.isFree ? "Acceso gratuito" : "Acceso por 1 año"}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-muted-foreground text-sm">
                  <span>Precio</span>
                  <span>{cartCourse.isFree ? "Gratis" : `S/ ${cartCourse.price}`}</span>
                </div>
                <div className="flex justify-between font-bold text-xl pt-4 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary">
                    {cartCourse.isFree ? "Gratis" : `S/ ${cartCourse.price}`}
                  </span>
                </div>
              </div>

              <div className="space-y-3 mt-6">
                <div className="flex gap-3 items-start p-3 bg-card rounded-lg border border-border/50">
                  <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {NO_REFUND_POLICY_TEXT}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
