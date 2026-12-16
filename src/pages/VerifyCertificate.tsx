import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Award, CheckCircle2, Search, XCircle, Loader2, ArrowLeft } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publicSupabase } from "@/lib/supabase";
import { PROVIDER_INFO } from "@/data/constants";

interface VerifiedCert {
  codigo: string;
  estudiante: string;
  curso: string;
  duracion: string;
  fecha_emision: string;
}

export default function VerifyCertificate() {
  const { code: urlCode } = useParams();
  const [code, setCode] = useState(urlCode || "");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<VerifiedCert | null>(null);

  const handleVerify = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setSearched(true);
    try {
      const { data, error } = await publicSupabase.rpc("verificar_certificado", {
        p_codigo: clean,
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      setResult(row && row.codigo ? row : null);
    } catch (err) {
      console.error("Error al verificar certificado:", err);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlCode) {
      handleVerify(urlCode);
    }
  }, [urlCode]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-12 max-w-2xl">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </Link>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="h-14 w-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
              <Award className="h-7 w-7" />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold">Verificador de Certificados</h1>
            <p className="text-sm text-muted-foreground">
              Ingresa el código impreso en el certificado para confirmar su autenticidad en{" "}
              <strong className="text-foreground">{PROVIDER_INFO.commercialName}</strong>.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify(code);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ej. CERT-2026-00001"
              className="font-mono uppercase flex-1"
              required
            />
            <Button type="submit" disabled={loading} className="gradient-hero text-primary-foreground border-0 font-bold gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Verificar
            </Button>
          </form>

          {searched && !loading && (
            result ? (
              <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2 text-emerald-500 font-bold">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Certificado Auténtico y Verificado</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-emerald-500/20">
                  <div>
                    <p className="text-xs text-muted-foreground">Código</p>
                    <p className="font-mono font-bold text-foreground">{result.codigo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fecha de Emisión</p>
                    <p className="font-semibold text-foreground">
                      {new Date(result.fecha_emision).toLocaleDateString("es-PE")}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Estudiante</p>
                    <p className="font-bold text-base text-foreground">{result.estudiante}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Curso completado</p>
                    <p className="font-semibold text-foreground">{result.curso}</p>
                    {result.duracion && (
                      <p className="text-xs text-muted-foreground mt-0.5">Duración académica: {result.duracion}</p>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground pt-2">
                  Emitido por {PROVIDER_INFO.commercialName} — {PROVIDER_INFO.businessName} (RUC {PROVIDER_INFO.ruc}).
                </p>
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-destructive/10 border border-destructive/30 flex items-start gap-3">
                <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-foreground">Código no encontrado</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    No existe un certificado emitido con el código <span className="font-mono font-semibold">{code.trim().toUpperCase()}</span>. Verifica que esté escrito correctamente.
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
