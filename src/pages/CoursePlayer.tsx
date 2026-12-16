import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  Play, Pause, Volume2, Maximize, CheckCircle, ChevronLeft, ChevronRight, Lock, 
  FileText, MessageSquare, StickyNote, Laptop, ExternalLink, Download, 
  Maximize2, Minimize2, Target, CheckSquare, Sparkles, ShieldCheck, MessageCircle, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/layout/Navbar";
import { useCourses } from "@/hooks/useCourses";
import { useAuth } from "@/hooks/useAuth";
import { isUserAdmin, getWhatsAppEnrollmentUrl } from "@/data/constants";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import VideoPlayer from "@/components/courses/VideoPlayer";

export default function CoursePlayer() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { getCourseById, isLoading } = useCourses();
  const { user, getCompletedLessons, completeLesson, isEnrolledIn } = useAuth();
  
  const course = courseId ? getCourseById(courseId) : undefined;
  
  const [completed, setCompleted] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isClassroomFullscreen, setIsClassroomFullscreen] = useState(false);
  const [downloadingResourceId, setDownloadingResourceId] = useState<string | null>(null);
  const [comments, setComments] = useState<{ id: string; author: string; text: string; time: string }[]>([]);
  const [newComment, setNewComment] = useState("");

  const allLessonIdsStr = course?.modules?.flatMap(m => m.lessons?.map(l => l.id) || [])?.join(',') || '';

  const allLessons = course?.modules?.flatMap((m) => m.lessons || []) || [];
  const currentIdx = allLessons.findIndex((l) => l.id === lessonId);
  const currentLesson = currentIdx !== -1 ? allLessons[currentIdx] : allLessons[0];

  useEffect(() => {
    if (!allLessonIdsStr) return;
    const lessonIds = allLessonIdsStr.split(',');
    getCompletedLessons(lessonIds).then(completedIds => {
        setCompleted(completedIds);
    });
  }, [allLessonIdsStr, getCompletedLessons]);

  useEffect(() => {
    if (!currentLesson?.id) return;
    try {
      const stored = localStorage.getItem(`comments_${currentLesson.id}`);
      if (stored) {
        setComments(JSON.parse(stored));
      } else {
        setComments([]);
      }
    } catch {
      setComments([]);
    }
  }, [currentLesson?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Cargando clase...</p>
        </div>
      </div>
    );
  }

  if (!course || !course.modules || course.modules.length === 0 || allLessons.length === 0 || !currentLesson) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
          <p className="text-lg font-bold text-foreground mb-2">Este curso aún no tiene lecciones publicadas.</p>
          <p className="text-sm max-w-md mb-6">Si eres administrador, asegúrate de haber insertado los módulos y lecciones en Supabase.</p>
          <Link to="/courses">
            <Button variant="outline">Volver al Catálogo de Cursos</Button>
          </Link>
        </div>
      </div>
    );
  }

  // ── Candado de Seguridad y Control de Acceso ────────────────
  const isAdmin = isUserAdmin(user?.email);
  const isEnrolled = Boolean(course?.isFree || (user && isEnrolledIn(course.id)) || isAdmin);
  const hasLessonAccess = Boolean(isEnrolled || currentLesson?.isFree);

  const progress = allLessons.length > 0 ? Math.round((completed.length / allLessons.length) * 100) : 0;

  const prevLesson = currentIdx > 0 ? allLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < allLessons.length - 1 ? allLessons[currentIdx + 1] : null;

  const handleAddComment = () => {
    if (!newComment.trim() || !currentLesson?.id) return;
    const authorName = user?.name || "Estudiante";
    const commentItem = {
      id: `comm_${Date.now()}`,
      author: authorName,
      text: newComment.trim(),
      time: "Hace un momento"
    };
    const updated = [commentItem, ...comments];
    setComments(updated);
    try {
      localStorage.setItem(`comments_${currentLesson.id}`, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setNewComment("");
  };

  const handleVideoEnded = async () => {
    if (course && !completed.includes(currentLesson.id) && !isUpdating) {
      setIsUpdating(true);
      const success = await completeLesson(course.id, currentLesson.id, completed, allLessons.length);
      if (success) {
        setCompleted([...completed, currentLesson.id]);
        if (nextLesson) {
          navigate(`/learn/${course.id}/${nextLesson.id}`);
        }
      }
      setIsUpdating(false);
    } else if (completed.includes(currentLesson.id) && nextLesson) {
      // Si ya estaba completada, simplemente avanzar al terminar el video
      navigate(`/learn/${course.id}/${nextLesson.id}`);
    }
  };

  const handleDownloadResource = async (res: any) => {
    const resourceKey = res.id || res.name;
    if (res.storagePath) {
      if (!isEnrolled) {
        toast.error("Estos archivos descargables son exclusivos para alumnos inscritos.");
        return;
      }
      setDownloadingResourceId(resourceKey);
      try {
        const { data, error } = await supabase.storage
          .from("course-resources")
          .createSignedUrl(res.storagePath, 60, { download: res.name || true });

        if (error || !data?.signedUrl) {
          throw error || new Error("No se pudo generar el enlace temporal.");
        }

        const link = document.createElement("a");
        link.href = data.signedUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.download = res.name || "";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (err) {
        console.error("Error al descargar recurso privado:", err);
        toast.error("No se pudo generar el enlace de descarga. Verifica tu inscripción.");
      } finally {
        setDownloadingResourceId(null);
      }
      return;
    }

    if (res.url && res.url !== "#") {
      window.open(res.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleMarkComplete = async () => {
    if (course && !completed.includes(currentLesson.id) && !isUpdating) {
      setIsUpdating(true);
      const success = await completeLesson(course.id, currentLesson.id, completed, allLessons.length);
      if (success) {
        setCompleted([...completed, currentLesson.id]);
        if (nextLesson) {
          navigate(`/learn/${course.id}/${nextLesson.id}`);
        }
      }
      setIsUpdating(false);
    } else if (completed.includes(currentLesson.id) && nextLesson) {
      navigate(`/learn/${course.id}/${nextLesson.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        {/* Main */}
        <div className="flex-1 p-4 lg:p-6 lg:max-w-4xl mx-auto w-full">
          {/* Video Player o Pantalla de Bloqueo */}
          <div className="mb-6">
            {hasLessonAccess ? (
              <VideoPlayer
                url={currentLesson.videoUrl || ""}
                title={currentLesson.title}
                onEnded={handleVideoEnded}
              />
            ) : (
              <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-card via-card to-amber-950/20 p-6 md:p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
                
                <div className="relative z-10 flex flex-col items-center text-center max-w-xl mx-auto">
                  <div className="h-16 w-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mb-5 shadow-inner">
                    <Lock className="h-8 w-8 animate-pulse" />
                  </div>

                  <Badge variant="outline" className="mb-3 border-amber-500/30 bg-amber-500/10 text-amber-400 font-semibold text-xs px-3 py-1">
                    🔒 Contenido Exclusivo para Alumnos
                  </Badge>

                  <h2 className="text-2xl md:text-3xl font-extrabold text-foreground tracking-tight mb-3">
                    {currentLesson.title}
                  </h2>

                  <p className="text-sm md:text-base text-muted-foreground mb-6 leading-relaxed">
                    Esta lección forma parte del curso oficial <span className="text-foreground font-semibold">"{course.title}"</span>. Para ver la clase en video, interactuar con el aula práctica y descargar los materiales, matricúlate ahora.
                  </p>

                  {/* Resumen del Curso */}
                  <div className="w-full bg-background/80 backdrop-blur-md rounded-xl p-4 border border-border mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-left w-full sm:w-auto">
                      {course.thumbnail && (
                        <img src={course.thumbnail} alt={course.title} className="w-14 h-14 rounded-lg object-cover border border-border flex-shrink-0" />
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Curso Oficial</p>
                        <p className="text-sm font-bold text-foreground line-clamp-1">{course.title}</p>
                        <p className="text-xs text-muted-foreground">{course.duration} · {allLessons.length} lecciones</p>
                      </div>
                    </div>
                    <div className="text-right sm:text-right w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
                      <span className="text-xs text-muted-foreground">Inversión</span>
                      <span className="text-lg font-black text-primary">
                        {course.isFree ? "Gratis" : `S/ ${course.price}`}
                      </span>
                    </div>
                  </div>

                  {/* Botones de Acción */}
                  <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                    {!user ? (
                      <>
                        <Link to={`/auth?redirect=/learn/${course.id}/${currentLesson.id}`} className="w-full sm:w-auto">
                          <Button size="lg" className="w-full gradient-hero text-primary-foreground border-0 font-bold shadow-lg">
                            Iniciar Sesión / Registrarme
                          </Button>
                        </Link>
                        <Link to={`/courses/${course.id}`} className="w-full sm:w-auto">
                          <Button size="lg" variant="outline" className="w-full">
                            Ver Detalles del Curso
                          </Button>
                        </Link>
                      </>
                    ) : (
                      <>
                        <a
                          href={getWhatsAppEnrollmentUrl(course.title, user.email)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full sm:w-auto"
                        >
                          <Button size="lg" className="w-full gradient-hero text-primary-foreground border-0 font-bold shadow-lg">
                            <MessageCircle className="h-4 w-4 mr-2" /> Inscríbete por WhatsApp ({course.isFree ? "Gratis" : `S/ ${course.price}`})
                          </Button>
                        </a>
                        <Link to={`/courses/${course.id}`} className="w-full sm:w-auto">
                          <Button size="lg" variant="outline" className="w-full">
                            Ver Detalles del Curso
                          </Button>
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <h2 className="text-xl font-bold mb-4">{currentLesson.title}</h2>

          <Tabs defaultValue={currentLesson.interactiveClassroomUrl ? "aula" : "descripcion"}>
            <TabsList className="bg-muted/50 mb-4 flex-wrap h-auto gap-1 p-1">
              {currentLesson.interactiveClassroomUrl && (
                <TabsTrigger value="aula" className="font-semibold text-cyan-400 data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-400">
                  <Laptop className="h-3.5 w-3.5 mr-1.5" />
                  Aula Interactiva
                </TabsTrigger>
              )}
              <TabsTrigger value="descripcion"><FileText className="h-3.5 w-3.5 mr-1.5" />Descripción</TabsTrigger>
              {currentLesson.assignment && (
                <TabsTrigger value="tarea" className="font-semibold text-amber-400 data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-400">
                  <Target className="h-3.5 w-3.5 mr-1.5" />
                  Ahora hazlo tú
                </TabsTrigger>
              )}
              <TabsTrigger value="recursos">
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Recursos {currentLesson.resources && currentLesson.resources.length > 0 ? `(${currentLesson.resources.length})` : ''}
              </TabsTrigger>
              <TabsTrigger value="notas"><StickyNote className="h-3.5 w-3.5 mr-1.5" />Notas</TabsTrigger>
              <TabsTrigger value="comentarios"><MessageSquare className="h-3.5 w-3.5 mr-1.5" />Comentarios</TabsTrigger>
            </TabsList>

            {/* TAB: AULA INTERACTIVA */}
            {currentLesson.interactiveClassroomUrl && (
              <TabsContent value="aula">
                {!hasLessonAccess ? (
                  <div className="p-10 text-center bg-card rounded-xl border border-amber-500/20 shadow-sm">
                    <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-3">
                      <Lock className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-lg mb-1">Aula Interactiva Protegida</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                      El explorador interactivo paso a paso y la descarga del software pedagógico están reservados exclusivamente para alumnos matriculados en este curso.
                    </p>
                    <Link to={`/courses/${course.id}`}>
                      <Button size="sm" className="gradient-hero text-primary-foreground border-0 font-bold">
                        Matricularme para desbloquear
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-muted/40 border border-border">
                      <div>
                        <h3 className="font-bold text-base flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-cyan-400" />
                          Aula Interactiva · {currentLesson.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Explora los conceptos, ramas e interacciones paso a paso.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setIsClassroomFullscreen(!isClassroomFullscreen)}
                          className="text-xs"
                        >
                          {isClassroomFullscreen ? (
                            <><Minimize2 className="w-3.5 h-3.5 mr-1.5" /> Salir de Pantalla Completa</>
                          ) : (
                            <><Maximize2 className="w-3.5 h-3.5 mr-1.5" /> Pantalla Completa</>
                          )}
                        </Button>

                        <a 
                          href={currentLesson.interactiveClassroomUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          <Button size="sm" variant="secondary" className="text-xs">
                            <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Abrir en nueva pestaña
                          </Button>
                        </a>

                        {currentLesson.allowDownloadClassroom && (
                          <a 
                            href={currentLesson.interactiveClassroomUrl} 
                            download
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <Button size="sm" variant="outline" className="text-xs">
                              <Download className="w-3.5 h-3.5 mr-1.5" /> Descargar Aula (.html)
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Visor Iframe del Aula */}
                    <div className={`rounded-xl border border-border overflow-hidden bg-slate-950 transition-all ${
                      isClassroomFullscreen ? "fixed inset-4 z-50 shadow-2xl flex flex-col bg-slate-950" : "w-full h-[620px]"
                    }`}>
                      {isClassroomFullscreen && (
                        <div className="p-3 bg-slate-900 border-b border-border flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                            <Laptop className="w-4 h-4 text-cyan-400" /> Aula Interactiva · Modo Pantalla Completa
                          </span>
                          <Button size="sm" variant="ghost" onClick={() => setIsClassroomFullscreen(false)}>
                            <Minimize2 className="w-4 h-4 mr-1.5" /> Cerrar
                          </Button>
                        </div>
                      )}
                      <iframe
                        src={currentLesson.interactiveClassroomUrl}
                        title={`Aula Interactiva: ${currentLesson.title}`}
                        className="w-full h-full border-0 flex-1 bg-white"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      />
                    </div>
                  </div>
                )}
              </TabsContent>
            )}

            {/* TAB: AHORA HAZLO TÚ (TAREA / APLICACIÓN PRÁCTICA) */}
            {currentLesson.assignment && (
              <TabsContent value="tarea">
                {!hasLessonAccess ? (
                  <div className="p-8 text-center bg-card rounded-xl border border-amber-500/20 shadow-sm">
                    <Lock className="h-8 w-8 text-amber-500/70 mx-auto mb-2" />
                    <h3 className="font-semibold text-base mb-1">Actividad Práctica Reservada</h3>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                      Las consignas y proyectos de aplicación práctica en tu cuenta real son exclusivas para alumnos matriculados en este curso.
                    </p>
                  </div>
                ) : (
                  <div className="p-6 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-500">
                        <Target className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-foreground">Ahora hazlo tú: Aplicación en tu cuenta real</h3>
                        <p className="text-xs text-muted-foreground">Consigna de aplicación práctica del módulo</p>
                      </div>
                    </div>

                    <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap pl-3 border-l-2 border-amber-500/50 py-1">
                      {currentLesson.assignment}
                    </div>

                    <div className="pt-2 text-xs text-muted-foreground flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-primary shrink-0" />
                      <span>Realiza esta práctica en tu cuenta de ChatGPT para consolidar la transformación de este módulo.</span>
                    </div>
                  </div>
                )}
              </TabsContent>
            )}
            <TabsContent value="descripcion">
              <div className="space-y-4 text-sm text-muted-foreground whitespace-pre-wrap">
                <p>
                  {currentLesson.description || "En esta lección aprenderás los conceptos fundamentales necesarios para aplicar IA en tu trabajo diario. Cubriremos las bases teóricas y veremos ejemplos prácticos que podrás replicar inmediatamente."}
                </p>
                {course?.id === "c0000000-0000-0000-0000-000000000003" && currentLesson.title.toLowerCase().includes("imágenes") && (
                  <div className="bg-primary/5 rounded-xl border border-primary/10 p-4 mt-2">
                    <h4 className="font-bold text-foreground text-xs uppercase tracking-wider mb-2">🎯 ¿Qué lograrás en esta clase?</h4>
                    <p className="text-xs mb-3 text-muted-foreground/90">
                      Aprenderás a generar contenido visual de alta calidad y anuncios en video enfocados a la venta y el marketing digital de tu negocio, ahorrando tiempo y presupuesto en producción.
                    </p>
                    <h4 className="font-bold text-foreground text-xs uppercase tracking-wider mb-2">🛠️ Herramientas clave que aprenderás:</h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <li className="flex items-start gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span><strong>Google Imagen (Nano Banana):</strong> Creación y refinamiento de imágenes.</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span><strong>ChatGPT:</strong> Redacción y estructuración de prompts eficaces.</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span><strong>Flow:</strong> Animación de imágenes y generación de video.</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span><strong>Sidance 2.0:</strong> Creación de piezas de video dinámicas y profesionales.</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="recursos">
              {!isEnrolled ? (
                <div className="p-8 text-center bg-card rounded-xl border border-amber-500/20 shadow-sm">
                  <Lock className="h-8 w-8 text-amber-500/70 mx-auto mb-2" />
                  <h3 className="font-semibold text-base mb-1">Recursos y Archivos Protegidos</h3>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    La descarga de los kits y archivos de trabajo (.zip) está disponible únicamente para alumnos inscritos en este curso.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentLesson.resources && currentLesson.resources.length > 0 ? (
                    currentLesson.resources.map((res: any) => {
                      const resourceKey = res.id || res.name;
                      const isDownloading = downloadingResourceId === resourceKey;
                      return (
                        <div key={resourceKey} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">{res.name}</span>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isDownloading}
                            onClick={() => handleDownloadResource(res)}
                          >
                            {isDownloading ? "Generando enlace..." : "Descargar"}
                          </Button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      No hay recursos adicionales para esta lección.
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
            <TabsContent value="notas">
              <Textarea placeholder="Escribe tus notas aquí..." value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[200px]" />
              <Button size="sm" className="mt-3">Guardar notas</Button>
            </TabsContent>
            <TabsContent value="comentarios">
              <div className="space-y-4">
                {comments.length > 0 ? (
                  <div className="space-y-3">
                    {comments.map((c) => (
                      <div key={c.id} className="flex gap-3 p-3 bg-muted/20 rounded-lg border border-border/50">
                        <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
                          {c.author.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{c.author} <span className="text-xs text-muted-foreground ml-2">{c.time}</span></p>
                          <p className="text-sm text-muted-foreground mt-0.5 whitespace-pre-wrap">{c.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 px-4 bg-muted/20 rounded-xl border border-dashed border-border">
                    <MessageSquare className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground">Aún no hay comentarios en esta lección</p>
                    <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                      ¿Tienes alguna duda o aporte sobre esta clase? Deja tu comentario abajo.
                    </p>
                  </div>
                )}

                <div className="space-y-2 pt-2">
                  <Textarea 
                    placeholder="Escribe tu consulta o aporte sobre esta lección..." 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="min-h-[80px]" 
                  />
                  <Button 
                    size="sm"
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                  >
                    Publicar Comentario
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <aside className="lg:w-80 border-l border-border bg-card p-4 lg:h-[calc(100vh-4rem)] lg:overflow-auto lg:sticky lg:top-16">
          <h3 className="font-bold mb-3">Contenido del Curso</h3>
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-muted-foreground">{progress}% completado</span>
              <span className="text-muted-foreground">{completed.length}/{allLessons.length}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <Accordion type="multiple" defaultValue={course.modules.map((m) => m.id)} className="space-y-2">
            {course.modules.map((mod) => (
              <AccordionItem key={mod.id} value={mod.id} className="border-0">
                <AccordionTrigger className="text-xs font-semibold hover:no-underline py-2">{mod.title}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-1">
                    {mod.lessons.map((lesson) => {
                      const isActive = lesson.id === currentLesson.id;
                      const isDone = completed.includes(lesson.id);
                      const isLessonFree = Boolean(lesson.isFree);
                      const canAccess = isEnrolled || isLessonFree;

                      return (
                        <Link
                          key={lesson.id}
                          to={`/learn/${course.id}/${lesson.id}`}
                          className={`flex items-center gap-2 py-2 px-2 rounded-lg text-xs transition-colors ${
                            isActive 
                              ? "bg-primary/10 text-primary font-medium" 
                              : "hover:bg-muted/50"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle className="h-3.5 w-3.5 text-success flex-shrink-0" />
                          ) : canAccess ? (
                            <Play className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-amber-500/70 flex-shrink-0" />
                          )}
                          <span className="flex-1 truncate">{lesson.title}</span>
                          {isLessonFree && !isEnrolled && (
                            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold">Gratis</span>
                          )}
                          <span className="text-muted-foreground">{lesson.duration}</span>
                        </Link>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-4 space-y-3">
            <Button
              onClick={handleMarkComplete}
              className="w-full gradient-hero text-primary-foreground border-0"
              disabled={!user || !hasLessonAccess || completed.includes(currentLesson.id) || isUpdating}
            >
              {!user 
                ? "Regístrate para guardar progreso" 
                : !hasLessonAccess
                  ? "🔒 Matrícula requerida"
                  : (completed.includes(currentLesson.id) ? "✓ Completada" : (isUpdating ? "Guardando..." : "Marcar como Completada"))}
            </Button>
            <div className="flex gap-2">
              {prevLesson && <Link to={`/learn/${course.id}/${prevLesson.id}`} className="flex-1"><Button variant="outline" className="w-full text-xs"><ChevronLeft className="h-3 w-3 mr-1" />Anterior</Button></Link>}
              {nextLesson && <Link to={`/learn/${course.id}/${nextLesson.id}`} className="flex-1"><Button variant="outline" className="w-full text-xs">Siguiente<ChevronRight className="h-3 w-3 ml-1" /></Button></Link>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
