import { useState, useMemo, useEffect } from "react";
import { supabase, publicSupabase, getStatelessAuthSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { isUserAdmin } from "@/data/constants";
import type { Course, CourseFilters } from "@/lib/types";

// ─────────────────────────────────────────────────────────────
// useCourses — Hook centralizado conectado a Supabase
// ─────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: CourseFilters = {
    category: "all",
    level: "all",
    price: "all",
    search: "",
};

export function useCourses(initialFilters?: Partial<CourseFilters>) {
    const { user } = useAuth();
    const isAdmin = isUserAdmin(user?.email);
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [filters, setFilters] = useState<CourseFilters>({
        ...DEFAULT_FILTERS,
        ...initialFilters,
    });

    useEffect(() => {
        let cancelled = false;

        const withTimeout = <T,>(promise: PromiseLike<T>, ms: number): Promise<T> => {
            return Promise.race([
                Promise.resolve(promise),
                new Promise<never>((_, reject) =>
                    setTimeout(() => reject(new Error("Tiempo de espera agotado al consultar cursos")), ms)
                ),
            ]);
        };

        const fetchCourses = async () => {
            setIsLoading(true);
            setError(null);
            try {
                let data: any = null;
                let error: any = null;
                let attempts = 0;

                // El admin usa un cliente sin locks con su JWT para previsualizar cursos en borrador (is_published = false)
                const client = isAdmin ? getStatelessAuthSupabase() : publicSupabase;

                while (attempts < 3) {
                    try {
                        const res = await withTimeout(
                            client.from('courses').select('*, modules(*, lessons(*))'),
                            8000
                        );
                        data = res.data;
                        error = res.error;
                    } catch (timeoutErr: any) {
                        if (isAdmin) {
                            console.warn("Cliente autenticado tardó demasiado, usando consulta pública como respaldo...");
                            const fallbackRes = await withTimeout(
                                publicSupabase.from('courses').select('*, modules(*, lessons(*))'),
                                8000
                            );
                            data = fallbackRes.data;
                            error = fallbackRes.error;
                            break;
                        }
                        throw timeoutErr;
                    }

                    if (error && (error.message.includes('lock') || error.message.includes('AbortError') || error.message.includes('bloqueo'))) {
                        attempts++;
                        console.warn(`Reintentando carga de Supabase (Intento ${attempts})...`);
                        await new Promise(resolve => setTimeout(resolve, 800));
                        continue;
                    }
                    break;
                }

                if (cancelled) return;
                if (error) throw error;

                // Mapear campos de snake_case (DB) a camelCase (Frontend Interface)
                const formattedCourses: Course[] = (data || []).map(row => ({
                    id: row.id,
                    title: row.title,
                    description: row.description,
                    longDescription: row.long_description,
                    category: row.category,
                    categoryLabel: row.category_label,
                    level: row.level,
                    price: Number(row.price),
                    isFree: row.is_free,
                    rating: Number(row.rating),
                    students: row.students,
                    instructor: row.instructor,
                    duration: row.duration,
                    lessonsCount: row.lessons_count,
                    thumbnail: (() => {
                        // Si el thumbnail en base de datos ya especifica una imagen local válida, respetarla prioritariamente
                        if (row.thumbnail && row.thumbnail.startsWith("/images/")) {
                            return row.thumbnail;
                        }

                        // Cursos oficiales de Claude por Nivel
                        const titleLower = (row.title || "").toLowerCase();
                        if (row.id === "c0000000-0000-0000-0000-000000000006" || (titleLower.includes("claude") && titleLower.includes("nivel 1"))) {
                            return "/images/curso-claude-nivel1.jpg";
                        }
                        if (row.id === "c0000000-0000-0000-0000-000000000007" || (titleLower.includes("claude") && titleLower.includes("nivel 2"))) {
                            return "/images/curso-claude-nivel2.jpg";
                        }
                        if (row.id === "c0000000-0000-0000-0000-000000000008" || (titleLower.includes("claude") && titleLower.includes("nivel 3"))) {
                            return "/images/curso-claude-nivel3.jpg";
                        }
                        if (titleLower.includes("claude")) {
                            return "/images/curso-claude-nivel1.jpg";
                        }

                        if (
                            titleLower.includes("generación de imágenes") || 
                            titleLower.includes("generacion de imagenes") || 
                            row.id === "c0000000-0000-0000-0000-000000000003" ||
                            row.thumbnail?.includes("photo-1618005182384-a83a8bd57fbe")
                        ) {
                            return "/images/generacion-imagenes-video-ia.jpg";
                        }
                        if (titleLower.includes("chatgpt sin confusión") || row.id === "c0000000-0000-0000-0000-000000000005") {
                            return "/images/curso-chatgpt-sin-confusion.jpg";
                        }
                        if (row.id === "c0000000-0000-0000-0000-000000000001" || titleLower.includes("ventas predecibles")) {
                            return "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800";
                        }
                        if (row.id === "c0000000-0000-0000-0000-000000000002" || titleLower.includes("acelerador 4c")) {
                            return "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800";
                        }
                        if (titleLower.includes("domina la ia") || row.id === "c0000000-0000-0000-0000-000000000004") {
                            return "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800";
                        }
                        if (!row.thumbnail || row.thumbnail.includes("photo-1677442136019-21780efad99a")) {
                            return "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800";
                        }
                        return row.thumbnail;
                    })(),
                    isNew: row.is_new,
                    isPopular: row.is_popular,
                    isPublished: row.is_published !== false,
                    whatYouLearn: row.what_you_learn || [],
                    requirements: row.requirements || [],
                    forWho: row.for_who || [],
                    updatedAt: 'Reciente',
                    modules: (row.modules || [])
                        .sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0))
                        .map((m: any) => ({
                            id: m.id,
                            title: m.title,
                            lessons: (m.lessons || [])
                                .sort((a: any, b: any) => (a.order_index || 0) - (b.order_index || 0))
                                .map((l: any) => ({
                                    id: l.id,
                                    title: l.title,
                                    duration: l.duration,
                                    isFree: l.is_free,
                                    videoUrl: l.video_url,
                                    description: l.description,
                                    interactiveClassroomUrl: l.interactive_classroom_url || l.resources?.find((r: any) => r.type === 'interactive_classroom' || r.type === 'classroom')?.url,
                                    allowDownloadClassroom: l.allow_classroom_download !== undefined ? l.allow_classroom_download : true,
                                    assignment: l.assignment || l.resources?.find((r: any) => r.type === 'assignment')?.content,
                                    resources: l.resources || []
                                }))
                        }))
                }));

                if (!cancelled) {
                    setCourses(formattedCourses);
                }
            } catch (err: any) {
                console.error("Error al cargar cursos:", err);
                if (!cancelled) {
                    setError(err.message);
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        fetchCourses();
        return () => {
            cancelled = true;
        };
    }, [isAdmin]);

    // ── Filtrado con memoización ───────────────────────────────
    const filteredCourses = useMemo<Course[]>(() => {
        return courses.filter((course) => {
            if (filters.search) {
                const query = filters.search.toLowerCase();
                const matchesTitle = course.title.toLowerCase().includes(query);
                const matchesDesc = course.description.toLowerCase().includes(query);
                const matchesCategory = course.categoryLabel.toLowerCase().includes(query);
                if (!matchesTitle && !matchesDesc && !matchesCategory) return false;
            }

            if (filters.category !== "all" && course.category !== filters.category) {
                return false;
            }

            if (filters.level !== "all") {
                const levelMap: Record<string, string> = {
                    Principiante: "Principiante",
                    Intermedio: "Intermedio",
                    Avanzado: "Avanzado",
                };
                if (course.level !== levelMap[filters.level]) return false;
            }

            if (filters.price === "free" && !course.isFree) return false;
            if (filters.price === "premium" && course.isFree) return false;

            return true;
        });
    }, [courses, filters]);

    // ── Cursos destacados (para Home) ─────────────────────────
    const featuredCourses = useMemo<Course[]>(() => {
        return courses.filter((c) => c.isPopular || c.isNew).slice(0, 3);
    }, [courses]);

    // ── Helpers de filtros ────────────────────────────────────
    const updateFilter = <K extends keyof CourseFilters>(key: K, value: CourseFilters[K]) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => setFilters(DEFAULT_FILTERS);

    const hasActiveFilters =
        filters.category !== "all" ||
        filters.level !== "all" ||
        filters.price !== "all" ||
        filters.search !== "";

    // ── Helpers de búsqueda ───────────────────────────────────
    const getCourseById = (id: string): Course | undefined => {
        return courses.find((c) => c.id === id);
    };

    const getRelatedCourses = (courseId: string, limit = 3): Course[] => {
        const course = getCourseById(courseId);
        if (!course) return [];
        return courses
            .filter((c) => c.id !== courseId && c.category === course.category)
            .slice(0, limit);
    };

    return {
        courses,
        filteredCourses,
        featuredCourses,
        totalResults: filteredCourses.length,
        isLoading,
        error,
        filters,
        updateFilter,
        resetFilters,
        hasActiveFilters,
        getCourseById,
        getRelatedCourses,
    };
}
