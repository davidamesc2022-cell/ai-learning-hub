import { useState } from "react";
import { BookOpen, CheckCircle2, Printer, ShieldAlert, Loader2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROVIDER_INFO } from "@/data/constants";
import { publicSupabase } from "@/lib/supabase";
import { toast } from "sonner";

interface SubmittedClaim {
  codigo: string;
  fecha: string;
  tipo: "RECLAMO" | "QUEJA";
  consumidorNombre: string;
  documentoTipo: string;
  documentoNumero: string;
  correo: string;
  servicio: string;
  monto: string;
  detalle: string;
  pedido: string;
}

export default function LibroReclamaciones() {
  const [nombre, setNombre] = useState("");
  const [docTipo, setDocTipo] = useState("DNI");
  const [docNumero, setDocNumero] = useState("");
  const [domicilio, setDomicilio] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [esMenor, setEsMenor] = useState(false);
  const [apoderado, setApoderado] = useState("");

  const [tipoBien, setTipoBien] = useState<"SERVICIO" | "PRODUCTO">("SERVICIO");
  const [servicio, setServicio] = useState("");
  const [monto, setMonto] = useState("");

  const [tipoReclamo, setTipoReclamo] = useState<"RECLAMO" | "QUEJA">("RECLAMO");
  const [detalle, setDetalle] = useState("");
  const [pedido, setPedido] = useState("");
  const [aceptaDeclaracion, setAceptaDeclaracion] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedClaim | null>(null);

  const todayFormatted = new Date().toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aceptaDeclaracion) {
      toast.error("Debes confirmar que los datos ingresados son verdaderos.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await publicSupabase.rpc("registrar_reclamacion", {
        p_consumidor_nombre: nombre.trim(),
        p_documento_tipo: docTipo,
        p_documento_numero: docNumero.trim(),
        p_domicilio: domicilio.trim(),
        p_telefono: telefono.trim(),
        p_correo: correo.trim(),
        p_es_menor: esMenor,
        p_apoderado: esMenor ? apoderado.trim() : null,
        p_tipo_bien: tipoBien,
        p_servicio: servicio.trim(),
        p_monto: monto ? Number(monto) : null,
        p_tipo_reclamo: tipoReclamo,
        p_detalle: detalle.trim(),
        p_pedido: pedido.trim(),
      });

      if (error) throw error;

      const codigoGenerado = typeof data === "string" ? data : (data as any)?.codigo || "LR-REGISTRADO";

      setSubmitted({
        codigo: codigoGenerado,
        fecha: new Date().toLocaleString("es-PE"),
        tipo: tipoReclamo,
        consumidorNombre: nombre.trim(),
        documentoTipo: docTipo,
        documentoNumero: docNumero.trim(),
        correo: correo.trim(),
        servicio: servicio.trim(),
        monto: monto ? `S/ ${monto}` : "No especificado",
        detalle: detalle.trim(),
        pedido: pedido.trim(),
      });

      toast.success(`Hoja de reclamación registrada con código ${codigoGenerado}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      console.error("Error al registrar reclamación:", err);
      toast.error("No se pudo registrar la hoja de reclamación. Por favor intenta nuevamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-10 max-w-4xl">
        <div className="mb-6 print:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </Link>
        </div>

        {/* Cabecera oficial INDECOPI */}
        <div className="bg-card border border-border rounded-2xl p-6 md:p-8 mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5 mb-5">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  Libro de Reclamaciones Virtual
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Conforme al Código de Protección y Defensa del Consumidor (Ley N.° 29571 y D.S. N.° 011-2011-PCM)
                </p>
              </div>
            </div>
            <div className="text-sm text-muted-foreground sm:text-right">
              <p className="font-semibold text-foreground">Fecha: {todayFormatted}</p>
              {submitted && (
                <p className="font-mono font-bold text-primary mt-0.5">N.° {submitted.codigo}</p>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm bg-muted/40 rounded-xl p-4 border border-border/60">
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold">Razón Social</p>
              <p className="font-semibold text-foreground">{PROVIDER_INFO.businessName}</p>
              <p className="text-xs text-muted-foreground">Nombre comercial: {PROVIDER_INFO.commercialName}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase font-semibold">RUC</p>
              <p className="font-semibold text-foreground font-mono">{PROVIDER_INFO.ruc}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground uppercase font-semibold">Domicilio Legal</p>
              <p className="font-medium text-foreground">{PROVIDER_INFO.address}</p>
            </div>
          </div>
        </div>

        {submitted ? (
          /* Constancia de registro */
          <div className="bg-card border border-success/40 rounded-2xl p-6 md:p-8 space-y-6 shadow-md">
            <div className="flex items-center gap-3 text-success">
              <CheckCircle2 className="h-8 w-8 shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Hoja de Reclamación Registrada
                </h2>
                <p className="text-sm text-muted-foreground">
                  Código correlativo: <span className="font-mono font-bold text-primary">{submitted.codigo}</span> · Fecha: {submitted.fecha}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm border-t border-b border-border py-5">
              <div>
                <p className="text-xs text-muted-foreground">Consumidor</p>
                <p className="font-semibold">{submitted.consumidorNombre}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Documento</p>
                <p className="font-semibold">{submitted.documentoTipo} {submitted.documentoNumero}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Correo de respuesta</p>
                <p className="font-semibold">{submitted.correo}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tipo / Monto</p>
                <p className="font-semibold">{submitted.tipo} · {submitted.monto}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Servicio / Curso</p>
                <p className="font-semibold">{submitted.servicio}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Detalle</p>
                <p className="whitespace-pre-wrap">{submitted.detalle}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Pedido del consumidor</p>
                <p className="whitespace-pre-wrap">{submitted.pedido}</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              De acuerdo con la normativa vigente (Ley N.° 31435), recibirás respuesta en tu correo electrónico en un plazo máximo de <strong>15 días hábiles improrrogables</strong>. Guarda o imprime esta constancia para tus registros.
            </p>

            <div className="flex flex-wrap gap-3 print:hidden">
              <Button onClick={() => window.print()} className="gap-2">
                <Printer className="h-4 w-4" /> Imprimir / Guardar PDF
              </Button>
              <Link to="/">
                <Button variant="outline">Volver al inicio</Button>
              </Link>
            </div>
          </div>
        ) : (
          /* Formulario oficial */
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 md:p-8 space-y-8 shadow-sm">
            {/* 1. Identificación del consumidor */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold border-b border-border pb-2">
                1. Identificación del Consumidor Reclamante
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="lr-nombre">Nombre completo *</Label>
                  <Input id="lr-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required placeholder="Nombres y apellidos" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lr-doc-tipo">Tipo de documento *</Label>
                  <Select value={docTipo} onValueChange={setDocTipo}>
                    <SelectTrigger id="lr-doc-tipo">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DNI">DNI</SelectItem>
                      <SelectItem value="CE">Carné de Extranjería</SelectItem>
                      <SelectItem value="PASAPORTE">Pasaporte</SelectItem>
                      <SelectItem value="RUC">RUC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lr-doc-num">Número de documento *</Label>
                  <Input id="lr-doc-num" value={docNumero} onChange={(e) => setDocNumero(e.target.value)} required placeholder="Ej. 12345678" />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="lr-domicilio">Domicilio *</Label>
                  <Input id="lr-domicilio" value={domicilio} onChange={(e) => setDomicilio(e.target.value)} required placeholder="Dirección, distrito y ciudad" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lr-telefono">Teléfono / WhatsApp *</Label>
                  <Input id="lr-telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} required placeholder="Ej. 999888777" />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lr-correo">Correo electrónico *</Label>
                  <Input id="lr-correo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required placeholder="tu@correo.com" />
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={esMenor} onCheckedChange={(v) => setEsMenor(Boolean(v))} />
                  <span>El reclamante es menor de edad</span>
                </label>
                {esMenor && (
                  <div className="space-y-1.5">
                    <Label htmlFor="lr-apoderado">Nombre completo del padre, madre o apoderado *</Label>
                    <Input id="lr-apoderado" value={apoderado} onChange={(e) => setApoderado(e.target.value)} required placeholder="Nombres y apellidos del apoderado" />
                  </div>
                )}
              </div>
            </section>

            {/* 2. Identificación del bien contratado */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold border-b border-border pb-2">
                2. Identificación del Bien Contratado
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Tipo *</Label>
                  <Select value={tipoBien} onValueChange={(v) => setTipoBien(v as "SERVICIO" | "PRODUCTO")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SERVICIO">Servicio (curso digital / formación)</SelectItem>
                      <SelectItem value="PRODUCTO">Producto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="lr-monto">Monto reclamado en soles (S/) (opcional)</Label>
                  <Input id="lr-monto" type="number" step="0.01" min="0" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="Ej. 147.00" />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="lr-servicio">Descripción del curso o servicio *</Label>
                  <Input id="lr-servicio" value={servicio} onChange={(e) => setServicio(e.target.value)} required placeholder="Ej. Claude Laboratorio: 31 Casos Prácticos de Negocio (Nivel 2)" />
                </div>
              </div>
            </section>

            {/* 3. Detalle de la reclamación y pedido */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold border-b border-border pb-2">
                3. Detalle de la Reclamación y Pedido del Consumidor
              </h2>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTipoReclamo("RECLAMO")}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    tipoReclamo === "RECLAMO"
                      ? "border-primary bg-primary/10"
                      : "border-border bg-muted/20 hover:bg-muted/40"
                  }`}
                >
                  <p className="font-bold text-sm">RECLAMO</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Disconformidad relacionada a los productos o servicios contratados.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTipoReclamo("QUEJA")}
                  className={`text-left p-4 rounded-xl border transition-colors ${
                    tipoReclamo === "QUEJA"
                      ? "border-primary bg-primary/10"
                      : "border-border bg-muted/20 hover:bg-muted/40"
                  }`}
                >
                  <p className="font-bold text-sm">QUEJA</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Malestar o descontento respecto a la atención al público (no relacionado al producto o servicio).
                  </p>
                </button>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lr-detalle">Detalle del {tipoReclamo.toLowerCase()} *</Label>
                <Textarea
                  id="lr-detalle"
                  value={detalle}
                  onChange={(e) => setDetalle(e.target.value)}
                  required
                  rows={4}
                  placeholder="Describe lo ocurrido con fechas y datos relevantes..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lr-pedido">Pedido concreto del consumidor *</Label>
                <Textarea
                  id="lr-pedido"
                  value={pedido}
                  onChange={(e) => setPedido(e.target.value)}
                  required
                  rows={3}
                  placeholder="Indica qué solución solicitas..."
                />
              </div>
            </section>

            {/* Aviso legal y envío */}
            <div className="p-4 rounded-xl bg-muted/40 border border-border text-xs text-muted-foreground space-y-2 leading-relaxed">
              <p className="flex items-start gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  La formulación del reclamo no impide acudir a otras vías de solución de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI. El proveedor dará respuesta al reclamo o queja en un plazo no mayor a <strong>quince (15) días hábiles improrrogables</strong>.
                </span>
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-sm cursor-pointer">
              <Checkbox
                checked={aceptaDeclaracion}
                onCheckedChange={(v) => setAceptaDeclaracion(Boolean(v))}
                className="mt-0.5"
              />
              <span className="text-muted-foreground">
                Declaro que los datos consignados en esta Hoja de Reclamación son verdaderos y autorizo el uso de mi correo electrónico para recibir la respuesta formal.
              </span>
            </label>

            <Button
              type="submit"
              disabled={submitting || !aceptaDeclaracion}
              size="lg"
              className="w-full gradient-hero text-primary-foreground border-0 font-bold"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registrando Hoja de Reclamación...
                </>
              ) : (
                "Enviar Hoja de Reclamación"
              )}
            </Button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
