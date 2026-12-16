import type { PricingPlan, Testimonial } from "@/lib/types";

export const plans: PricingPlan[] = [
  {
    name: "Free",
    monthlyPrice: 0,
    annualPrice: 0,
    badge: "",
    features: [
      { text: "Acceso al primer módulo de cada curso", included: true },
      { text: "Mini-curso introductorio", included: true },
      { text: "Comunidad gratuita", included: true },
      { text: "Cursos completos", included: false },
      { text: "Certificados de finalización", included: false },
      { text: "Sesiones en vivo", included: false },
    ],
    cta: "Crear Cuenta Gratis",
    highlighted: false,
  },
  {
    name: "Pro",
    monthlyPrice: 29,
    annualPrice: 290,
    badge: "Recomendado",
    features: [
      { text: "Acceso a TODOS los cursos completos", included: true },
      { text: "Nuevos cursos y actualizaciones", included: true },
      { text: "Comunidad VIP de Alumnos", included: true },
      { text: "Certificados verificados", included: true },
      { text: "Recursos y plantillas descargables", included: true },
      { text: "Mentorías en vivo", included: false },
    ],
    cta: "Comenzar con Pro",
    highlighted: true,
  },
  {
    name: "Elite",
    monthlyPrice: 99,
    annualPrice: 990,
    badge: "VIP",
    features: [
      { text: "TODO lo del plan Pro", included: true },
      { text: "1 sesión grupal de Q&A al mes", included: true },
      { text: "Auditoría de tu proyecto (1 al mes)", included: true },
      { text: "Llamada de bienvenida de 15 min", included: true },
      { text: "Networking selecto", included: true },
      { text: "Soporte prioritario por WhatsApp", included: true },
    ],
    cta: "Lista de Espera",
    highlighted: false,
  },
];

export const testimonials: Testimonial[] = [
  {
    name: "Carlos Ramírez",
    title: "Dueño de E-commerce y Emprendedor",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120",
    quote: "Gracias a las estrategias de IA de David, logramos automatizar el contenido de nuestras redes y el soporte de nuestra tienda online. Nuestras ventas subieron un 40% en 2 meses.",
    rating: 5,
  },
  {
    name: "Ana Martínez",
    title: "Propietaria de Agencia Creativa y Fundadora",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120",
    quote: "El curso práctico de inteligencia artificial me permitió optimizar la creación de propuestas y piezas gráficas para mis clientes. Hacemos en horas lo que antes nos tomaba días.",
    rating: 5,
  },
  {
    name: "Roberto Silva",
    title: "Consultor de Negocios y Fundador Pyme",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120&h=120",
    quote: "Tenía miedo de que la IA fuera compleja, pero David la enseña de forma muy práctica. Logré implementar flujos automáticos en mi negocio y reduje costos operativos.",
    rating: 5,
  },
];

export const ADMIN_EMAILS = [
  "davidamesc2022@gmail.com"
];

export const SHOW_MEMBERSHIPS = false;

export const WHATSAPP_ENROLLMENT_NUMBER = "51913321222";

export const NO_REFUND_POLICY_TEXT =
  "No hay devolución por cambio de opinión ni porque el curso no resulte para ti. Un cobro duplicado o algo ofrecido que no se entregue se atienden según la ley.";

export const PROVIDER_INFO = {
  commercialName: "Academia David Ames",
  businessName: "Grupo Empresarial Marena S.A.C.",
  ruc: "20613668480",
  address: "Jirón Alonso Mercadillo 900, Chupaca, Junín",
  email: "davidamesc2022@gmail.com",
};

export function getWhatsAppEnrollmentUrl(courseTitle: string, userEmail?: string): string {
  const emailPart = userEmail ? ` Mi correo registrado es: ${userEmail}` : "";
  const message = `Hola David Ames, deseo inscribirme en el curso "${courseTitle}".${emailPart}`;
  return `https://wa.me/${WHATSAPP_ENROLLMENT_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function isUserAdmin(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}
