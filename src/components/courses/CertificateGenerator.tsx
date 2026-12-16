import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Download, Loader2, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PROVIDER_INFO } from "@/data/constants";

interface CertificateGeneratorProps {
    studentName: string;
    courseName: string;
    issueDate: string;
    certificateCode?: string;
    duration?: string;
}

// Espacio preparado para co-certificación institucional (ej. CIP Junín) cuando se cuente con logo PNG y firmante autorizado
const CO_CERTIFIER: {
    enabled: boolean;
    institutionName: string;
    logoUrl: string;
    signerName: string;
    signerTitle: string;
} = {
    enabled: false,
    institutionName: "",
    logoUrl: "",
    signerName: "",
    signerTitle: "",
};

export default function CertificateGenerator({
    studentName,
    courseName,
    issueDate,
    certificateCode = "MUESTRA-00000",
    duration,
}: CertificateGeneratorProps) {
    const certificateRef = useRef<HTMLDivElement>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const generatePDF = async () => {
        if (!certificateRef.current) return;

        setIsGenerating(true);
        try {
            const canvas = await html2canvas(certificateRef.current, {
                scale: 3,
                useCORS: true,
                backgroundColor: "#ffffff",
            });

            const imgData = canvas.toDataURL("image/jpeg", 1.0);
            const pdf = new jsPDF("l", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Certificado_${certificateCode}_${courseName.replace(/\s+/g, "_")}.pdf`);
        } catch (error) {
            console.error("Error generating certificate:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-6">
            <Button
                onClick={generatePDF}
                disabled={isGenerating}
                className="gradient-hero text-primary-foreground border-0 shadow-lg"
            >
                {isGenerating ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generando PDF...</>
                ) : (
                    <><Download className="mr-2 h-4 w-4" /> Descargar Certificado PDF</>
                )}
            </Button>

            <div className="w-full overflow-hidden flex justify-center bg-muted/30 p-4 rounded-xl border border-border">
                <div
                    className="relative origin-top transform scale-50 sm:scale-75 md:scale-100 shadow-2xl"
                    style={{ width: "800px", height: "600px", flexShrink: 0 }}
                >
                    <div
                        ref={certificateRef}
                        className="absolute inset-0 bg-white text-slate-900 flex flex-col items-center justify-center p-14 border-[12px] border-double border-blue-900/30"
                    >
                        {/* Cabecera institucional */}
                        <div className="absolute top-10 flex items-center gap-6">
                            <div className="flex flex-col items-center">
                                <div className="h-14 w-14 bg-blue-700 text-white flex items-center justify-center text-2xl font-black rounded-2xl mb-1.5 shadow-md">
                                    DA
                                </div>
                                <h2 className="text-base font-extrabold uppercase tracking-widest text-blue-900">
                                    {PROVIDER_INFO.commercialName}
                                </h2>
                                <p className="text-[11px] text-slate-500 font-medium">
                                    {PROVIDER_INFO.businessName} · RUC {PROVIDER_INFO.ruc}
                                </p>
                            </div>

                            {CO_CERTIFIER.enabled && CO_CERTIFIER.logoUrl && (
                                <div className="flex flex-col items-center border-l border-slate-200 pl-6">
                                    <img
                                        src={CO_CERTIFIER.logoUrl}
                                        alt={CO_CERTIFIER.institutionName}
                                        className="h-14 object-contain mb-1.5"
                                    />
                                    <p className="text-[11px] font-bold text-slate-700">
                                        {CO_CERTIFIER.institutionName}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Esquinas decorativas */}
                        <div className="absolute top-0 left-0 w-28 h-28 border-t-[10px] border-l-[10px] border-blue-700/40 rounded-tl-2xl" />
                        <div className="absolute bottom-0 right-0 w-28 h-28 border-b-[10px] border-r-[10px] border-blue-700/40 rounded-br-2xl" />

                        <p className="text-lg italic tracking-wider text-slate-500 mt-20 mb-3">
                            CERTIFICADO DE FINALIZACIÓN
                        </p>
                        <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">
                            Otorgado a
                        </p>

                        <h1 className="text-4xl font-extrabold mb-5 text-blue-900 border-b-2 border-blue-700/20 pb-3 px-10 text-center w-full">
                            {studentName}
                        </h1>

                        <p className="text-base text-slate-600 max-w-lg text-center leading-relaxed">
                            Por haber completado satisfactoriamente todos los módulos y requisitos del curso:
                        </p>

                        <h2 className="text-2xl font-bold mt-4 mb-2 text-center max-w-xl text-slate-900">
                            {courseName}
                        </h2>
                        {duration && (
                            <p className="text-xs text-slate-500 font-medium">
                                Duración académica: {duration}
                            </p>
                        )}

                        {/* Pie con firmas y código verificable */}
                        <div className="absolute bottom-12 w-full px-16 flex justify-between items-end">
                            <div className="text-center">
                                <p className="text-sm font-semibold border-b border-slate-400 pb-1 w-36 mx-auto text-slate-800">
                                    {issueDate}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-1.5 uppercase tracking-wider">
                                    Fecha de Emisión
                                </p>
                            </div>

                            <div className="text-center flex flex-col items-center">
                                <Award className="h-10 w-10 text-amber-500 mb-1" />
                                <p className="text-[10px] text-slate-700 font-mono font-bold">
                                    CÓDIGO: {certificateCode}
                                </p>
                                <p className="text-[9px] text-slate-500">
                                    Verificar en academia.davidamesc.com/verificar
                                </p>
                            </div>

                            <div className="text-center">
                                <p className="text-sm font-semibold italic border-b border-slate-400 pb-1 w-40 mx-auto text-slate-800" style={{ fontFamily: "cursive" }}>
                                    David Ames
                                </p>
                                <p className="text-[10px] text-slate-500 mt-1.5 uppercase tracking-wider">
                                    Director · {PROVIDER_INFO.commercialName}
                                </p>
                            </div>

                            {CO_CERTIFIER.enabled && CO_CERTIFIER.signerName && (
                                <div className="text-center">
                                    <p className="text-sm font-semibold border-b border-slate-400 pb-1 w-40 mx-auto text-slate-800">
                                        {CO_CERTIFIER.signerName}
                                    </p>
                                    <p className="text-[10px] text-slate-500 mt-1.5 uppercase tracking-wider">
                                        {CO_CERTIFIER.signerTitle}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
