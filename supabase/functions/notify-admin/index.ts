// Supabase Edge Function: notify-admin
// Envía correo automático gratis vía Resend (3,000 correos/mes) al administrador
// cuando entra una nueva pregunta en `forum_threads` o una hoja en `reclamaciones`.
// Requiere secreto RESEND_API_KEY configurado en Supabase -> Edge Functions -> Secrets.

const ADMIN_EMAIL = "davidamesc2022@gmail.com";
const FROM_EMAIL = "Academia David Ames <onboarding@resend.dev>";

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
    if (webhookSecret && req.headers.get("x-webhook-secret") !== webhookSecret) {
      return new Response("Unauthorized", { status: 401 });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response("Missing RESEND_API_KEY secret", { status: 500 });
    }

    const payload = await req.json();
    const table = payload?.table;
    const record = payload?.record;

    if (!table || !record) {
      return new Response("Invalid webhook payload", { status: 400 });
    }

    let subject = "";
    let html = "";

    if (table === "forum_threads") {
      const threadUrl = `https://academia.davidamesc.com/community/thread/${record.id}`;
      subject = `Nueva pregunta en el foro (${record.category || "Comunidad"}): ${record.title || "Sin título"}`;
      html = `
        <h2>Nueva pregunta en Academia David Ames</h2>
        <p><strong>Pilar / Categoría:</strong> ${record.category || "Sin categoría"}</p>
        <p><strong>Título:</strong> ${record.title || ""}</p>
        <p><strong>Detalle:</strong></p>
        <blockquote style="border-left:3px solid #2563eb;padding-left:12px;color:#334155;">
          ${String(record.content || "").replace(/\n/g, "<br/>")}
        </blockquote>
        <p><a href="${threadUrl}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">Responder pregunta</a></p>
        <p style="font-size:12px;color:#64748b;">Plazo comprometido de respuesta: máximo 2 días hábiles.</p>
      `;
    } else if (table === "reclamaciones") {
      subject = `[LIBRO DE RECLAMACIONES] ${record.tipo_reclamo || "RECLAMO"} ${record.codigo || ""}`;
      html = `
        <h2>Nueva Hoja de Reclamación Registrada</h2>
        <p><strong>Código:</strong> ${record.codigo || ""}</p>
        <p><strong>Tipo:</strong> ${record.tipo_reclamo || ""}</p>
        <p><strong>Consumidor:</strong> ${record.consumidor_nombre || ""} (${record.documento_tipo || ""} ${record.documento_numero || ""})</p>
        <p><strong>Contacto:</strong> ${record.correo || ""} · ${record.telefono || ""}</p>
        <p><strong>Servicio:</strong> ${record.servicio || ""}</p>
        <p><strong>Detalle:</strong> ${String(record.detalle || "").replace(/\n/g, "<br/>")}</p>
        <p><strong>Pedido:</strong> ${String(record.pedido || "").replace(/\n/g, "<br/>")}</p>
        <p><a href="https://academia.davidamesc.com/admin" style="display:inline-block;padding:10px 16px;background:#dc2626;color:#fff;text-decoration:none;border-radius:6px;">Abrir Panel de Admin</a></p>
        <p style="font-size:12px;color:#64748b;">Plazo legal INDECOPI: 15 días hábiles improrrogables.</p>
      `;
    } else {
      return new Response("Ignored table", { status: 200 });
    }

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [ADMIN_EMAIL],
        subject,
        html,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      return new Response(`Resend error: ${errText}`, { status: 500 });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(`Error: ${String(err)}`, { status: 500 });
  }
});
